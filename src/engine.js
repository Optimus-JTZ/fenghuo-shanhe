import * as T from '../vendor/three.module.js'
import {prepareBreakage25} from './charge25.js'
import {preservedSun25} from './preservedSun25.js'
import {buildZhabei} from './zhabei.js'
import {warehouse} from './warehouse.js'
import {createEffects} from './fx.js'
import {createWeapon} from './weapon.js'
import {createSoldier} from './characters.js'
import {contacts11} from './contact11.js'
import {applySun22} from './weatherLight22.js'
import {atmosphere} from './lighting.js'
import {pipeline} from './post.js'
import {reflection} from './reflection.js'
import {destruction} from './destruction.js'
import {illumination} from './irradiance.js'
import {roof09} from './roof09.js'
import {exit09} from './exit09.js'
import {ledger23} from './ink23.js'
import {storyprops09} from './storyprops09.js'
import {relief10} from './relief10.js'
import {fieldLights} from './lights12.js'
import {garrison13} from './garrison13.js'
import {strafe13} from './strafe13.js'
import {distantRanks} from './ranks12.js'
import {floors11} from './floors11.js'
import {viewPacks15} from './packs15.js'
import {builders19} from './maps19.js'
import {construct19} from './district19.js'
import {resident19} from './resident19.js'
import {slide19} from './spatial19.js'
import {storeys15} from './storeys15.js'

const V=T.Vector3, ground=-3.75, clamp=T.MathUtils.clamp
export function engine(canvas,options){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
  // Stable near-to-far depth bins improve early-Z rejection, while opaque
  // objects in the same bin still share a shader and a bound material.
  const band=z=>z<.949?0:z<.98?1:z<.99?2:z<.995?3:z<.997?4:z<.999?5:6
  renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||
    band(a.z)-band(b.z)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)
  renderer.shareViewLight24=true
  renderer.reusePrograms28=true
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.autoClear=false
  renderer.info.autoReset=false
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  const scene=new T.Scene(),hands=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.039,149),gunCamera=new T.PerspectiveCamera(58,1,.01,5)
  scene.background=new T.Color(0xe8dbbe);scene.fog=new T.FogExp2(0x9e9a94,.014)
  const hemi=new T.HemisphereLight(0xf7eddf,0x897b72,1.54),sun=new T.DirectionalLight(0xffdcab,2.85)
  sun.position.set(-29,21,-52);sun.target.position.set(0,0,-8)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:.1,far:105,left:-34,right:34,top:31,bottom:-31})
  sun.shadow.bias=-.000084;sun.shadow.normalBias=.016;scene.add(sun,sun.target,hemi)
  renderer.shadowMap.preserver25=preservedSun25(renderer,scene,sun)
  const lighting=atmosphere(renderer,scene,hands)
  const key=new T.DirectionalLight(0xffdbb0,2.5),fill=new T.DirectionalLight(0xb7d8ff,.95),ambient=new T.HemisphereLight(0xfff1d9,0x8d7871,1.5)
  key.position.set(-2,4,-3);fill.position.set(3,1,1);hands.add(key,ambient,fill)
  const weapon=createWeapon();hands.add(weapon.root)
  hands.add(weapon.interaction.root)
  key.castShadow=true;key.target.position.set(0,-.113,-.57);hands.add(key.target)
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{near:.05,far:3,left:-.82,right:.82,top:.82,bottom:-.82})
  key.shadow.normalBias=.0014;key.shadow.bias=-.00006
  weapon.root.traverse(a=>{if(a.isMesh&&!a.material.transparent)a.castShadow=a.receiveShadow=true})
  const boxes=[],solids=[],fires=[],exterior=new T.Group();exterior.position.y=ground;scene.add(exterior)
  function add(x,z,w,d,top,bottom=0){
    const b=new T.Box3(new V(x-w/2,bottom,z-d/2),new V(x+w/2,top,z+d/2))
    boxes.push(b)
    if(bottom<1.6&&top>.1&&z>.1)solids.push(b)
    return b
  }
  const street=buildZhabei(exterior,(x,z,w,d,h)=>add(x,z,w,d,h+ground,ground),(x,y,z,w)=>fires.push([x,y+ground,z,w]))
  const indoors=boxes.length
  const roomIndex=scene.children.length
  const room=warehouse(scene,add)
  const landscape=scene.children.slice(roomIndex).filter(o=>['南岸','闸北 · 远处工场'].includes(o.name))
  const indoorObjects=scene.children.slice(roomIndex).filter(o=>!landscape.includes(o))
  add(0,10,40,20,0,-.3);add(0,-30,110,60,ground,ground-.3)
  add(0,10,40,20,4.55,4.36)
  if(__QA__)scene.userData.occluders=boxes.slice(indoors).map(b=>[...b.min.toArray(),...b.max.toArray()])
  scene.userData.destruction=destruction(scene,exterior,boxes,ground)
  scene.userData.traceGeometry={boxes,actors:[],version:0}
  const effects=createEffects(scene,hands,fires,options,weapon)
  const indirect=illumination(scene,hands,options,renderer)
  scene.userData.indirect=indirect
  const post=pipeline(renderer,options,scene,camera,hands,gunCamera,sun,fires)
  const hall=new T.Group(),props=new T.Group(),roof=new T.Group(),lane=new T.Group()
  hall.add(...indoorObjects,props)
  scene.add(hall,roof,lane)
  relief10(hall)
  const story=storyprops09(props)
  const pen23=ledger23(lane,weapon)
  const surfaces={room:{boxes,solids,bounds:[-31.37,31.37,.604,53.36]},roof:{boxes:[],solids:[],bounds:[-31.37,31.37,.604,53.36]},exit:{boxes:[],solids:[]}}
  const boundary=area=>(x,z,w,d,top,bottom=0)=>{
    const box=new T.Box3(new V(x-w/2,bottom,z-d/2),new V(x+w/2,top,z+d/2))
    surfaces[area].boxes.push(box)
    if(bottom<1.6&&top>.1)surfaces[area].solids.push(box)
    return box
  }
  const roofView=roof09(roof,boundary('roof')),evac=exit09(lane,boundary('exit'))
  for(const sheet of lane.userData.letters23||[])pen23.cast.mount(sheet.material)
  indirect.bind(scene)
  surfaces.exit.bounds=evac.bounds
  const outsideBoxes=boxes.filter((b,i)=>i<indoors||b.nav13||b.surfaceTrace&&b.max.z<0)
  const offset=new V(0,-20.75,0)
  const castDown=new T.Ray(),impactDown=new V()
  const projectDistrict=offset=>outsideBoxes.map(b=>{
    const proxy=b.clone().translate(offset)
    if(b.rayOnly)proxy.rayOnly=true
    proxy.strike=b.strike||'masonry'
    if(b.surfaceTrace)proxy.surfaceTrace=(input,hit)=>{
      castDown.copy(input);castDown.origin.sub(offset)
      impactDown.copy(hit).sub(offset)
      if(!b.surfaceTrace(castDown,impactDown))return false
      hit.copy(impactDown).add(offset)
      return true
    }
    return proxy
  })
  const streetOffset=new V(0,-ground,0)
  const shifted=projectDistrict(offset),roadBoxes=projectDistrict(streetOffset)
  function refit(proxies,displacement){
    for(let i=0;i<proxies.length;i++){
      proxies[i].copy(outsideBoxes[i]).translate(displacement)
      proxies[i].disabled=!!outsideBoxes[i].disabled
    }
  }
  surfaces.roof.boxes.push(...shifted,new T.Box3(new V(-60,-24.8,-66),new V(60,-24.5,0)))
  const extra=floors11(scene,outsideBoxes)
  const arcade=scene.userData.arcades20
  if(arcade){
    extra.areas[1].road20=arcade.area
    arcade.area.street20=extra.areas[1]
    extra.areas[1].bounds[2]=arcade.area.bounds[2]
    arcade.invalidate20=()=>{
      scene.userData.traceGeometry.version++
      renderer.shadowMap.needsUpdate=true
    }
  }
  extra.areas[1].boxes.push(...roadBoxes,new T.Box3(new V(-33,-.33,-36),new V(33,0,0)))
  for(const [index,zone] of Object.entries(extra.areas))if(+index!==2&&+index!==7)surfaces['floor'+index]=zone
  extra.attach(2,surfaces.room,hall);extra.attach(7,surfaces.roof,roof)
  const structure=scene.userData.structure15=storeys15(scene,surfaces,hall,roof,extra)
  const garrison=scene.userData.garrison13=garrison13(scene)
  const aircraft=scene.userData.aircraft13=strafe13(scene)
  const localLights=fieldLights(scene,options)
  indirect.bind(scene)
  let location='room',area=surfaces.room,event=null,floorNo=0
  const primed25=prepareBreakage25(scene,indirect)
  const packed=viewPacks15(scene)
  scene.userData.packStats15=packed.stats
  const frontier=resident19(scene,hands,packed,surfaces)
  scene.userData.resident19=frontier.report
  let sortieView=null
  function changePlace(place='room'){
    if(sortieView)sortieView.root.visible=false
    if(builders19.has(place)&&!frontier.has(place)){
      const data=construct19(place)
      surfaces[place]=data.area
      if(data.site){
        data.site.signal19=()=>{
          if(location!==place)return
          scene.userData.traceGeometry.version++
          renderer.shadowMap.needsUpdate=true
        }
        data.site.onGlass19=point=>scene.userData.onGlass19?.(point)
        data.site.onDebris19=(point,amount,wood)=>scene.userData.onDebris19?.(point,amount,wood)
      }
      scene.add(data.root);indirect.bind(data.root);packed.register(data.root)
      frontier.set(place,data)
    }
    sortieView=frontier.get(place)
    scene.userData.frontier17=!!sortieView
    primed25.arm(!!sortieView)
    scene.userData.district19=sortieView?.site||null
    if(sortieView)sortieView.root.visible=true
    location=scene.userData.place=place;area=surfaces[place]
    hall.visible=place==='room';roof.visible=place==='roof';lane.visible=place==='exit'
    floorNo=place.startsWith('floor')?Number(place.slice(5)):roof.visible?7:hall.visible?2:0
    extra.set(floorNo)
    structure.show(floorNo)
    const lift=floorNo===1?-ground:floorNo?(2-floorNo)*4.15:0
    if(floorNo===1)refit(roadBoxes,streetOffset)
    exterior.position.y=ground+lift;exterior.visible=!lane.visible&&!sortieView
    for(const o of landscape){o.position.y=lift;o.position.z=floorNo&&o.name==='南岸'?34:0;o.visible=!lane.visible&&!sortieView}
    effects.location(sortieView?'exit':place,lift)
    const state=scene.userData.traceGeometry
    state.place=place;state.boxes=area.boxes;state.version++
    if(roof.visible){
      sun.position.set(46,15,31);sun.target.position.set(0,0,9)
      if(!night){sun.intensity=4.28;sun.color.set(0xffc78b);hemi.intensity=1.52}
      scene.fog.density=night?.016:.0104
    }else{
      sun.position.set(-29,21,-52);sun.target.position.set(0,0,-8)
      if(sortieView){
        // Match the bright opening in the sky panorama. The cold skylight
        // sets the shadow floor, independently of the warm grazing sun.
        sun.position.set(-27,night?23:21,-46)
        hemi.intensity=night?1.06:1.68;sun.intensity=night?1.56:4.38
        hemi.groundColor.set(night?0x827467:0xae8a72)
        if(place==='river17')hemi.groundColor.set(night?0x617585:0xb8aea0)
        scene.fog.density=night?.022:place==='ruins'?.018:.0138
        applySun22(place,night,sun,hemi,scene.fog)
      }
      if(lane.visible){hemi.intensity=1.16;sun.intensity=1.12;scene.fog.density=.026}
    }
    renderer.shadowMap.needsUpdate=true
  }
  changePlace('room')
  const reflectStreet=reflection(renderer,scene,camera,exterior,options,ground-.052,packed)
  let night=false,lastPlayer=null,lastShadow=-1,high=false
  function setNight(value,place='room',retain=false){
    if(!retain){
      aircraft.reset()
      scene.userData.resetRoom?.()
      scene.userData.destruction.reset()
      scene.userData.interiorDamage?.reset()
    }
    scene.userData.traceGeometry.version++
    indirect.reset()
    scene.userData.traceGeometry.fade(10)
    night=value
    hemi.color.set(value?0x95c5ed:0xb9d9fc);hemi.groundColor.set(value?0x7d6053:0x8b766b)
    hemi.intensity=value?.87:1.14
    sun.intensity=value?1.6:5.1;sun.color.set(value?0x9ad0ff:0xffd99d)
    scene.background.set(value?0x1f3043:0xe8dbbe);scene.fog.color.set(value?0x30445e:0x9e9d97)
    scene.fog.density=value?.018:.0085
    key.color.set(value?0x91b8eb:0xffdeb3);key.intensity=value?1.07:2.67
    ambient.intensity=value?.37:.87
    fill.intensity=value?.46:.79
    changePlace(place)
    renderer.shadowMap.needsUpdate=true
  }
  function floor(n,dark){
    setNight(dark,n===2?'room':n===7?'roof':'floor'+n,true)
  }
  function resize(){
    high=options.quality==='high'||options.quality==='path'
    // Supersample fine mesh edges on desktop. Bound both dimensions and the
    // pixel budget so ultrawide displays do not allocate a 4K stack twice.
    const path=options.quality==='path'
    const cap=path?3072:3840
    const pixelBudget=path?4700000:6500000
    const desired=high?Math.max(devicePixelRatio,path?1.34:1.44):devicePixelRatio
    const scale=high?Math.max(devicePixelRatio,Math.min(desired,cap/innerWidth,cap*.8/innerHeight,Math.sqrt(pixelBudget/(innerWidth*innerHeight)))):devicePixelRatio
    renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=gunCamera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix();gunCamera.updateProjectionMatrix()
    renderer.shadowMap.enabled=options.quality!=='low'
    const detail=high?4096:options.quality==='steady'?1792:2048
    if(detail!==sun.shadow.mapSize.x){
      sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(detail,detail)
    }
    post.resize(1)
    renderer.shadowMap.needsUpdate=true
  }
  resize();addEventListener('resize',resize)
  const contacts=contacts11(scene,indirect),ranks=distantRanks(scene,indirect)
  function soldier(side,seed){
    const model=createSoldier(side,seed)
    contacts.add(model.root)
    ranks.register(model.root)
    scene.userData.traceGeometry.actors.push(model.root)
    indirect.bind(model.allMaterials||model.root)
    if(model.profile.portrait?.index26!=null){
       model.retire26=()=>{
         if(model.root.visible)return false
         contacts.remove(model.root)
         const list=scene.userData.traceGeometry.actors,index=list.indexOf(model.root)
         if(index>=0)list.splice(index,1)
         scene.remove(model.root);model.release26();return true
       }
    }
    scene.add(model.root);model.root.visible=false;return model
  }
  let porter
  function stationHands(t){
    if(floorNo!==4){if(porter)porter.root.visible=false;return}
    if(!porter)porter=soldier('ally',3)
    const carrying=event?.carrying,p=event?.p,done=event?.stage==='climb'&&event.trip?.index>2||event?.day>28
    const man=porter.root
    man.visible=true
    if(carrying)man.position.set(p.pos.x+2.69,0,p.pos.z)
    else man.position.set(done?23.1:17.95,0,done?28.1:25.11)
    man.rotation.y=carrying?Math.PI/2:done?2.68:-.95
    const delta=dir.subVectors(camera.position,man.position)
    const phi=Math.atan2(delta.x,delta.z)-man.rotation.y
    porter.pose({time:t,age:t,profile:porter.profile,disarmed:true,carrying,move:carrying?p.move:0,
      distance:delta.length(),attention:carrying?0:Math.atan2(Math.sin(phi),Math.cos(phi))})
  }
  const ray=new T.Ray(),pt=new V(),dir=new V()
  function wallDistance(a,d,max=95,contact=null){
    ray.set(a,d)
    let best=max*max,hit=false
    // A large part of the facade can become thousands of independent
    // colliders. Check a finite segment against live bounds before any
    // triangle query. Keep the original nearest surface and tie order.
    const X=a.x+d.x*max,Y=a.y+d.y*max,Z=a.z+d.z*max
    const minX=Math.min(X,a.x)-1e-6,maxX=Math.max(X,a.x)+1e-6
    const minY=Math.min(Y,a.y)-1e-6,maxY=Math.max(Y,a.y)+1e-6
    const minZ=Math.min(Z,a.z)-1e-6,maxZ=Math.max(Z,a.z)+1e-6
    const vision=__QA__&&!!contact?.vision
    const boxes=area.grid19&&!vision?area.grid19.query(minX,minZ,maxX,maxZ):area.boxes
    for(let n=0;n<boxes.length;n++){
      const b=boxes[n]
      if(b.disabled||b.walkOnly19||vision&&b.part19?.kind==='pane'||b.max.z<minZ||b.min.z>maxZ||b.max.x<minX||b.min.x>maxX||b.min.y>maxY||b.max.y<minY)continue
      if(ray.intersectBox(b,pt)){
        if(b.surfaceTrace&&!b.surfaceTrace(ray,pt))continue
        const dd=a.distanceToSquared(pt)
        if(dd<best){
          best=dd;hit=true
          if(contact){contact.kind=b.strike||'masonry';contact.surface=b}
        }
      }
    }
    const range=hit?Math.sqrt(best):max
    return !sortieView&&floorNo&&arcade?arcade.hitTest(a,d,range,exterior.position.y,vision,contact):range
  }
  function sight(a,b){
    dir.subVectors(b,a)
    // A visibility query only needs the first blocker between the eyes
    // and the target. Reject disjoint extents without a ray test. Read live
    // bounds so moving fragments and newly opened holes take effect now.
    const length=dir.length()-.025
    if(length<=0)return true
    const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x)
    const z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z)
    const y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y)
    ray.set(a,dir.normalize())
    const list=area.grid19?area.grid19.query(x0,z0,x1,z1):area.boxes
    for(let i=0;i<list.length;i++){
      const box=list[i]
      if(box.disabled||box.walkOnly19||box.part19?.kind==='pane'||box.min.z>z1||box.max.z<z0||box.min.x>x1||box.max.x<x0||box.min.y>y1||box.max.y<y0)continue
      if(!ray.intersectBox(box,pt)||box.surfaceTrace&&!box.surfaceTrace(ray,pt))continue
      if(a.distanceToSquared(pt)<length*length)return false
    }
    if(!sortieView&&floorNo&&arcade&&arcade.hitTest(a,dir,length,exterior.position.y,true,null)<length)return false
    return true
  }
  function collide(p,dx,dz,feet=0,body=1.77){
    if(area.grid19)return slide19(area,p,dx,dz,feet,body)
    const oldX=p.x,oldZ=p.z
    const radius=.305
    const [x0,x1,z0,z1]=area.bounds
    for(let axis of ['x','z']){
      const other=axis==='x'?'z':'x',del=axis==='x'?dx:dz
      if(!del)continue
      // Resolve the room boundary first so sliding along one wall cannot put the
      // second sweep beyond the corner of a crate next to that wall.
      p[axis]=axis==='x'?clamp(p.x+del,x0,x1):clamp(p.z+del,z0,z1)
      const fixed=p[other],upper=feet+body,lower=feet+.005
      const solids=area.solids
      for(let k=0;k<solids.length;k++){
        const b=solids[k]
        if(b.hazard16||b.disabled||b.rayOnly||b.max.y<=lower||b.min.y>upper)continue
        if(fixed<=b.min[other]-radius||fixed>=b.max[other]+radius)continue
        const lowerEdge=b.min[axis]-radius,upperEdge=b.max[axis]+radius
        if(p[axis]<=lowerEdge||p[axis]>=upperEdge)continue
        const from=axis==='x'?oldX:oldZ
        if(b.outside&&from>lowerEdge+.0003&&from<upperEdge-.0003){
          // A wreck may have just settled across the player. Never snap
          // the capsule to the far side of a pile in response to one step.
          // Permit egress toward the nearer face, block deeper motion.
          const direction=(from-lowerEdge)-(upperEdge-from)
          if(del*direction<0)p[axis]=from
          continue
        }
        p[axis]=del>0?lowerEdge:upperEdge
      }
    }
    p.x=clamp(p.x,x0,x1);p.z=clamp(p.z,z0,z1)
    if(area.road20&&p.z<.294&&(p.z< -33.74||Math.abs(p.x)>20.76||oldZ< -33.74||Math.abs(oldX)>20.76)){
      const x=p.x,z=p.z
      p.x=oldX;p.z=oldZ
      slide19(area.road20,p,x-oldX,z-oldZ,feet,body)
    }
    if(floorNo)structure.resolve?.(p,oldX,oldZ,feet,body)
  }
  const cameraDir=new V(),point=new V()
  function project(world){
    camera.getWorldDirection(cameraDir)
    const front=point.subVectors(world,camera.position).dot(cameraDir)>.04
    point.copy(world).project(camera)
    return {x:point.x*(front?1:-1),y:point.y,front}
  }
  function view(p,t){
    lastPlayer=p
    const shake=p.shake*options.shake/100
    const kick=p.shot<.48?(.109*(Math.exp(-p.shot*10.6)-Math.exp(-p.shot*148))-.0105*Math.exp(-(((p.shot-.196)/.055)**2)))*(.43+options.shake/74)*(1-.24*p.crouch-.15*p.ads):0
    camera.position.copy(p.pos)
    const twist=(p.recoilAxis||.12)*kick
    const dip=(p.land||0)*.021*options.shake/62
    camera.rotation.set(p.pitch+(p.pitch17||0)+kick+shake*Math.sin(t*58)-dip,p.yaw+shake*Math.cos(t*47)-twist,(p.heel17||0)+shake*.5*Math.sin(t*39)-twist*1.18+p.move*Math.sin(p.walk)*.005*(1-p.ads),'YXZ')
    if(p.heel17||p.pitch17){
      camera.rotation.z+=p.heel17||0;camera.rotation.x+=p.pitch17||0
    }
    if(p.intro){
      const u=Math.min(1,t/4.15),e=u*u*(3-2*u)
      const eyeX=-1.64+.57*e,eyeZ=8.01-.37*e
      camera.position.x+=(eyeX-camera.position.x)*p.intro
      camera.position.y-=p.intro*(.141-.026*e-.006*Math.sin(t*2.18))
      camera.position.z+=(eyeZ-camera.position.z)*p.intro
      const yaw=Math.atan2(eyeX+1.275,eyeZ-6.59)+.145
      camera.rotation.y+=p.intro*(yaw-p.yaw+.003*Math.sin(t*1.3))
      camera.rotation.x+=p.intro*(.058+.005*Math.sin(t*.95))
      camera.rotation.z-=p.intro*.0047*Math.sin(t*1.3)
    }
    if(p.detail>.001&&event?.place==='exit'){
      const blend=p.detail*p.detail*(3-2*p.detail)
      camera.position.lerp(point.set(34.902,1.571,11.967),blend)
      const target=-Math.PI/2-camera.rotation.y
      camera.rotation.y+=Math.atan2(Math.sin(target),Math.cos(target))*blend
      camera.rotation.x+=(-1.067-camera.rotation.x)*blend
    }
    if(p.frame24?.u>.001){
      const a=p.frame24.u,b=a*a*(3-2*a),o=p.frame24.at
      camera.position.lerp(point.set(o.x+.109,o.y+1.338+.008*Math.sin(t*2.79),o.z+.663),b)
      const h=.121-p.yaw
      camera.rotation.y+=Math.atan2(Math.sin(h),Math.cos(h))*b
      camera.rotation.x+=(-.458-p.pitch)*b
    }
    const fov=64-p.ads*34+p.run*4-p.intro*35-(p.detail||0)*22-
      (p.inspect23||0)*(1-(p.detail||0))*(1-p.ads)*26
    if(fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld()
    if(event?.place==='handover22'||event?.disarmed24)weapon.root.visible=false
    weapon.pose({time:t,move:p.move,run:p.run,crouch:p.crouch,ads:p.ads,shot:p.shot,reload:p.reload<0?-1:p.reload/(p.sidearm?1.95:2.7),swayX:p.swayX,swayY:p.swayY,lower:p.lower,rounds:p.clip,
      sidearm:p.sidearm,swap:p.swap,knife:p.knife,guard:p.guard,parry:p.parry,
      airborne:p.airborne,vertical:p.vy,land:p.land,emptyReload:p.clip===0&&p.shot<90,loadCount:Math.min(5-p.clip,p.reserve),
      toss:p.toss,aid:p.firstAid,stride:p.walk,strafe:p.strafe})
  }
  let lastSolar=-1
  // Keep both sides of the roof stairwell under one sun until the player
  // is out of the doorway. Interpolate its direction outside the landing.
  const shade=new T.Color(0xffd99d),amber=new T.Color(0xffc78b)
  function skyShift(){
    if(!roof.visible){lastSolar=-1;return}
    const edge=Math.min(Math.abs(camera.position.x)-23.45,6.4-Math.abs(camera.position.z-27))
    const u=1-T.MathUtils.smoothstep(edge,0,5.49)
    if(Math.abs(lastSolar-u)<.0001)return
    lastSolar=u
    sun.position.set(-29+75*u,21-6*u,-52+83*u)
    sun.target.position.set(0,0,-8+17*u)
    if(!night){
      sun.intensity=5.1-.82*u;sun.color.copy(shade).lerp(amber,u)
      hemi.intensity=1.14+.38*u
    }
    scene.fog.density=night?.018-.002*u:.0085+.0019*u
    renderer.shadowMap.needsUpdate=true
  }
  const axisView=new V()
  function visibility(){
    camera.getWorldDirection(axisView)
    const windowSpan=Math.hypot(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    const cone=windowSpan/Math.hypot(1,windowSpan)+.02
    exterior.visible=!lane.visible&&!sortieView&&(axisView.z<cone||camera.position.z<.12)
    // The rear annex is wholly behind the camera while aiming north.
    const back=scene.userData.receivingHall
    if(back)back.visible=!(camera.position.z<1.18&&Math.abs(camera.position.x)<17&&axisView.z< -cone)
  }
  // The warehouse, off-duty floors and city share a graph. Three's default
  // world update walks every storey even when an entire branch is hidden,
  // then repeats it for puddle reflections. Evaluate visible branches once
  // after animation for both cameras. Whenever an object reappears it gets
  // its complete parent transform before sorting or shadow projection.
  scene.matrixWorldAutoUpdate=hands.matrixWorldAutoUpdate=false
  function composeVisible(o){
    if(!o.visible)return
    if(o.matrixAutoUpdate)o.updateMatrix()
    if(o.matrixWorldAutoUpdate)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)
    o.matrixWorldNeedsUpdate=false
    const list=o.children
    for(let i=0;i<list.length;i++)composeVisible(list[i])
  }
  function render(dt,time,elapsed,draw=true){
    if(draw){renderer.info.reset();skyShift();visibility();primed25.begin()}
    effects.update(dt,time,night,lastPlayer?.shot,lastPlayer?.sidearm)
    if(sortieView?.site)sortieView.site.damage.update(dt,night)
    if(!sortieView){
      street?.(time,night)
      scene.userData.destruction.update(dt,time,night)
      scene.userData.interiorDamage?.update(dt,time,night)
      structure.update(dt,event,effects)
    }
    scene.userData.traceGeometry.fade(dt)
    if(event?.stage){
      scene.userData.wear13?.(event.day===26||event.stage==='supply'||event.stage==='post')
      garrison.update(dt,time,night,camera,event,draw)
      if(dt>0||draw)aircraft.update(dt,time,night,camera,event,draw)
    }
    indirect.update(dt,camera,night,draw)
    stationHands(time)
    if(draw){contacts.update(camera);ranks.render(camera);effects.drawSheets(camera);lighting(camera,night,lastPlayer?.intro||0,time)}
    if(sortieView){if(draw)sortieView.update(time,camera.position,event)}
    else if(location!=='exit')room(time,night,camera.position,options.quality,draw?renderer:null,camera)
    if(floorNo)extra.update(dt,time,night,camera.position,event)
    if(floorNo===1)refit(roadBoxes,streetOffset)
    if(roof.visible){
      refit(shifted,offset)
      roofView.update(dt,time,event?.flag||0,camera.position,options.quality,night,camera)
    }else if(lane.visible){
      evac.update(dt,time,event?.route||0,event)
      pen23.pose(event,time)
    }
    else if(!sortieView)story.update(event?.stage||'supply',event?.elapsed||0,event?.actionProgress||0)
    if(!draw)return
    // All main surfaces are native. Keep render targets fixed in combat.
    const interval=high?1/45:options.quality==='steady'?.16:location==='room'&&camera.position.z<3.4?.122:.093
    if(time<lastShadow||time-lastShadow>=interval){
      renderer.shadowMap.needsUpdate=true;lastShadow=time
    }
    key.position.copy(sun.position).sub(sun.target.position).transformDirection(camera.matrixWorldInverse).multiplyScalar(1.51).add(key.target.position)
    const direct=scene.userData.indoor19?(.31+.69*indirect.sunVisibility):location==='room'?(.49+.51*indirect.sunVisibility):sortieView?.site?.lamps?(.31+.69*indirect.sunVisibility):1
    key.intensity=(night?1.05:2.82)*direct
    localLights(camera,dt,night,floorNo)
    for(const node of scene.children)composeVisible(node)
    if((location==='room'||floorNo===1)&&exterior.visible)reflectStreet(time,floorNo===1?-ground:0,renderer.shadowMap.needsUpdate)
    // Reflections have finished with the complete instance lists. A
    // shadow refresh also sees every caster, including those behind us.
    packed.begin(camera,renderer.shadowMap.needsUpdate,sun)
    const portals=sortieView?.site?.portals19||(!sortieView&&floorNo&&exterior.visible?arcade?.portals19:null)
    try{
      portals?.begin(camera,renderer.shadowMap.needsUpdate,sun,sortieView?0:exterior.position.y,!__QA__||!scene.userData.restoreCasters21)
      post.render(time,night,lastPlayer,composeVisible)
    }finally{portals?.finish();packed.finish();primed25.end()}
  }
  async function prepareDistrict27(place,dark,progress){
    if(!builders19.has(place))return
    const existed=frontier.has(place)
    setNight(dark,place,true)
    if(existed)return
    progress(1)
    await post.prepareDistrict27(sortieView.root)
    progress(2)
    // Prepare the first visible floor, ground textures, plume and shadow
    // variants without changing the mission clock, counters or actor state.
    const previous=camera.position.clone(),rot=camera.quaternion.clone()
    camera.position.set(0,1.62,place==='river17'?0:10)
    camera.rotation.set(-.071,0,0,'YXZ');camera.updateMatrixWorld()
    try{
      primed25.arm(true,true)
      renderer.shadowMap.needsUpdate=true
      render(0,0,0,true)
    }finally{
      camera.position.copy(previous);camera.quaternion.copy(rot);camera.updateMatrixWorld()
      renderer.shadowMap.needsUpdate=true
    }
  }
  return {prepareDistrict27,camera,weapon,effects,view,render,setNight,floor,resize,soldier,wallDistance,sight,collide,project,ground,renderer,scene,hands,
    pen23,narrative(data){event=data},get bounds(){return area.bounds},get contactArea(){return area},get place(){return location}}
}
