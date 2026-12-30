import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
const {sin,cos,abs,hypot,PI,min,max,exp,atan2}=Math
const V=T.Vector3,R=.447
const clamp=(x,a,b)=>min(b,max(a,x))
const cargo=['ricepannier29','cases29','quiltload29']
const normal=new V(0,0,1),axis=new V()
export function loadCart29(scene,game=null){
 const root=new T.Group(),bed=new T.Group(),arms=new T.Group()
 root.name='淮海 · 两截红布';scene.add(root);root.add(bed)
 const item=(parent,key)=>{
   const m=prop19(key)
   const o=new T.Mesh(m.g,m.mat)
   o.name=m.label;o.castShadow=o.receiveShadow=true
   parent.add(o);return o
 }
 const wheel=item(root,'rim29')
 const frame=item(bed,'barrowframe29'),legs=item(bed,'stands29')
 item(bed,'grainflag29');item(bed,'homeflag29')
 const loads=cargo.map(k=>item(bed,k))
 bed.add(arms)
 const hands=[]
 if(game?.scene.userData.grip29){
   for(const side of [-1,1]){
     const g=new T.Group()
     g.position.set(.3172*side,.2907,-1.1641)
     g.rotation.y=PI
     arms.add(g)
     game.scene.userData.grip29(g,-side,0,0,0,'rail',1.043,.43146)
     if(!g.children.length)continue
     const mirror=g.children[0],[p,s]=mirror.children
     // Fitted to all 26,293 vertices of the grip morph in tools/handle29.py.
     p.position.set(-13.4481,26.62081,-13.19828)
     p.rotation.set(-.51066,-1.09564,.72004,'XYZ')
     const shaft=new V(.076,.061,.463).normalize()
     const roll=new T.Quaternion().setFromAxisAngle(shaft,.865)
     p.position.applyQuaternion(roll);p.quaternion.premultiply(roll)
     const wrist=new V(49,-28,55).applyQuaternion(p.quaternion).add(p.position)
     hands.push({mirror,p,s,wrist})
   }
 }
 let lift=0,roll=0,last=null,travel=0
 function reset(){
    root.visible=arms.visible=false
    last=null;travel=roll=lift=0
    wheel.rotation.x=0
 }
 function show(x,z,time,speed=0,mode=0,y=0,heading=0,held=false,lean=0){
    const dt=last?max(0,min(.08,time-last.time)):0
    if(last&&hypot(x-last.x,z-last.z)<1.152){
       const turn=.5*(heading+last.heading)
       travel+=(z-last.z)*cos(turn)+(x-last.x)*sin(turn)
    }
    last={time,x,z,heading}
    const amount=1-exp(-dt*9.71)
    lift+=((held?1:0)-lift)*amount
    const effort=min(1,abs(speed)*.77)
    const angle=travel/R
    const tilt=lean*lift+.009*effort*sin(angle*2.193)+.006*effort*sin(angle*11.01)
    roll+=(tilt-roll)*amount
    root.visible=true;root.position.set(x,R+y,z);root.rotation.y=heading
    wheel.rotation.set(angle,0,roll,'ZYX')
    bed.rotation.set(lift*.192+.009*effort*sin(angle*4.73),0,roll,'ZXY')
    bed.position.y=effort*.005*sin(angle*8.81)
    loads.forEach((o,j)=>{o.visible=j===mode})
    if(held&&hands.length){
       arms.visible=true
       for(const {mirror,p,s,wrist}of hands){
          s.position.copy(wrist)
          axis.set(218,99+18*lift,412).normalize()
          s.quaternion.setFromUnitVectors(normal,axis)
          s.position.addScaledVector(axis,-13)
          s.scale.set(.877,.877,1.112)
       }
    }else arms.visible=false
    return {travel,angle,lift,roll}
 }
 scene.userData.indirect?.bind(root)
 reset()
 return {root,bed,wheel,frame,legs,hands,show,reset}
}
export function beginHaul29(g,r,q){
 const wagon=loadCart29(g.scene,g)
 const heavy=r.chapter===4
 const mode=heavy?0:r.chapter===1?1:2
 const field=g.scene.userData.district19
 const state=r.cart29={x:q.x,z:q.z,yaw:0,rate:0,lean:0,distance:0,held:false,mode,blocked:false,drop:0,
   terrain:field.y27(q.x,q.z),effort:heavy?1.18:mode===1?.915:.693}
 const grip=new V(q.x,.947,q.z-1.644)
 const slot={state,wagon,grip,site:field}
 const bounds=field.area.barrow29=new T.Box3()
 bounds.hulls=[new T.Box3(),new T.Box3(),new T.Box3()]
 updateCartBounds(slot)
 wagon.show(q.x,q.z,0,0,mode,state.terrain)
 return slot
}
export function endHaul29(slot,p,g){
 if(!slot)return
 p.haul29=false;slot.site.area.barrow29=null
 g.weapon.root.visible=true
 slot.wagon.reset()
 slot.wagon.root.removeFromParent()
}
function updateCartBounds({site,state:v}){
 const all=site.area.barrow29
 const sy=sin(v.yaw),cy=cos(v.yaw)
 all.makeEmpty()
 for(let i=0;i<3;i++){
   const h=all.hulls[i],t=(i-1)*.513
   const x=v.x+sy*t,z=v.z+cy*t
   h.min.set(x-.622,v.terrain+.023,z-.27)
   h.max.set(x+.622,v.terrain+(v.mode===2?1.478:v.mode===0?1.144:1.267),z+.27)
   h.haul29=true;h.strike='timber';all.union(h)
 }
}
function clear(site,x,z,yaw){
 // Sweep the wheel case, shoulders of both panniers and the shafts.
 // Use the actual piles that have settled after each shot.
 const l=site.area.grid19.query(x-1.317,z-1.484,x+1.317,z+1.287,true)
 const sn=sin(yaw),cs=cos(yaw)
 for(const b of l){
   if(b.haul29||b.disabled||b.rayOnly||b.max.y<.099||b.min.y>1.554)continue
   for(const t of [-.93,-.434,0,.452]){
     const X=x+t*sn,Z=z+t*cs,hx=t<-.698?.416:.655,hz=.353
     if(X+hx<=b.min.x||X-hx>=b.max.x||Z+hz<=b.min.z||Z-hz>=b.max.z)continue
     return false
   }
 }
 return true
}
export function push29(slot,dt,{p,g,held,sound,s,r,q,done,warning}){
 const {wagon,site,state:v,grip}=slot
 const diff=hypot(p.pos.x-grip.x,p.pos.z-grip.z)
 const down=held('KeyE')||held('Enter')
 const crouch=held('ControlLeft')||held('ControlRight')||p.duck
 const live=down&&!s.map&&!s.travel&&!r.hot&&p.grounded&&!crouch
 const gripReady=diff<1.081&&p.pos.z<v.z-.685
 const was=v.held
 v.held=live&&(was||gripReady)
 const tilt=Number(held('KeyA'))-Number(held('KeyD'))
 const walk=Number(held('KeyW'))-Number(held('KeyS'))
 if(was!==v.held){
    sound.play(v.held?'grabClip':'use',-.038,v.held?.48:.219)
    g.weapon.root.visible=!v.held
    p.haul29=v.held
    if(v.held){p.run=0;p.jumpRequest=0}
 }
 const step=1-exp(-dt*(v.held?(walk?3.97/v.effort:8.771):10.923))
 v.rate+=((v.held&&diff<.293?walk*(walk>0?1.341:.839)/(.81+.296*v.effort):0)-v.rate)*step
 const pushing=v.held&&abs(v.rate)>.017
 const distance=pushing?clamp(v.rate*dt,-r.walked,r.pathLength-r.walked):0
 const steer=tilt*.543-clamp((v.x-q.x)*.218,-.184,.184)
 const rate=tilt?1.19:.443
 const angle=v.held?clamp(v.yaw+clamp(steer-v.yaw,-rate*dt,rate*dt),-.536,.536):v.yaw
 const yaw=abs(distance)<.0001&&!tilt?v.yaw:angle
 let x=clamp(v.x+distance*sin(yaw),q.x-2.052,q.x+2.052),z=v.z+distance*cos(yaw)
 const safe=!v.held||clear(site,x,z,yaw)
 v.blocked=!safe&&abs(distance)>.001
 if(safe){
   v.distance+=distance
   v.x=x;v.z=z;v.yaw=yaw
   r.walked=clamp(v.z-q.z,0,r.pathLength)
 }
 grip.set(v.x-1.657*sin(v.yaw),.911,v.z-1.657*cos(v.yaw))
 if(v.held){
    const x=grip.x-p.pos.x,z=grip.z-p.pos.z,dist=hypot(x,z)
    const k=min(1,dt*4.833/max(.00001,dist))
    g.collide(p.pos,x*k,z*k,p.foot)
    if(diff>1.254){v.held=p.haul29=false;g.weapon.root.visible=true}
    if(pushing&&safe&&s.time>v.drop){
       sound.play('step',tilt*.13,.213+.046*v.effort)
       v.drop=s.time+.607/max(.4,abs(v.rate))
    }
 }
 const rough=site.y27(v.x,v.z),left=site.y27(v.x-.42,v.z),right=site.y27(v.x+.42,v.z)
 v.terrain+=clamp(rough-v.terrain,-dt*.482,dt*.482)
 updateCartBounds(slot)
 v.lean=clamp((right-left)*.447+tilt*.047+sin(v.distance*3.834)*.013,-.163,.163)
 const pose=wagon.show(v.x,v.z,s.time,pushing?v.rate:0,v.mode,v.terrain,v.yaw,v.held,v.lean)
 v.angle=pose.angle;v.lift=pose.lift
 r.progress=r.walked/r.pathLength
 if(r.pathLength-r.walked<.032){
   // Finish at an actual hand-over, with the wheel at rest.
   if(v.held&&down&&walk>0)v.rate=0
   if(abs(v.x-q.end[0])>1.297)return '离卸车口太远　·　按 S 倒车，A / D 对准路口'
   if(v.held||diff<1.21){
     if(v.held)return '到接应处了　·　松开 <kbd>E</kbd> 落下支脚'
     if(!down&&pose.lift<.049&&p.grounded){done();return ''}
     return '放稳车把，等接应的人接手'
   }
 }
 if(warning||r.hot)return '扫射将至　·　松开 <kbd>E</kbd>，按住 <kbd>Ctrl</kbd> 伏低'
 if(v.blocked)return '前面被挡住了　·　按 <kbd>S</kbd> 退车，<kbd>A</kbd> / <kbd>D</kbd> 绕行'
 if(!gripReady&&!v.held)return '绕到后面的红布条旁，靠近两根车把'
 if(!v.held)return '站起后按住 <kbd>E</kbd> 握住车把'
 return 'W / S　推车、倒车　　A / D　转向　　松 E 放下　·　'+Math.ceil(r.pathLength-r.walked)+' 米'
}
