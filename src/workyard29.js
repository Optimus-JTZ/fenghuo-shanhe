import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {shiftBill29} from './waybill29.js'
const {PI,sin,cos,min,max,abs,exp,round,hypot}=Math,H=PI*.5,V=T.Vector3
const alive=q=>!!(q&&!q.broken&&!q.air)
function rim(){
 const m=prop19('rim29'),mesh=new T.Mesh(m.g,m.mat)
 mesh.name='西路 · 脱下的木轮'
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
export function wheelScene29(w,car){
 const {site,draw}=w,{x,z,yaw=-.317,height}=car
 const rim=car.details[2],a=car.q
 const axle=prop19('tooljack29')
 const stand=draw(a,axle.g,axle.mat,x,height,z,.949,1.074,1.057,0xf3d7a2,0,yaw)
 const u=cos(yaw),v=-sin(yaw)
 const service=site.repairCart29={q:a,p:null,car,rim,stand,eye:new V(x+.229*u,height+.451,z+.229*v),
    standing:new V(x+1.441*u,0,z+1.441*v)}
 const X=-12.193,Z=.872
 const data=prop19('rim29')
 const wheel=draw(null,data.g,data.mat,X,site.y27(X,Z)+.164,Z,1,1,1,0xcbb096,.081,.637,1.471)
 site.looseRim29={p:null,record:wheel,eye:new V(X,.231,Z),standing:new V(X+.938,0,Z+.262),ground29:true}
 let old=-1,revision=-1
 site.parkCart29=(chapter=0,kind='',hasWheel=false)=>{
   const event=chapter===4,mode=!event?0:hasWheel?3:kind==='rimSet29'?2:1
   if(old===mode&&site.epoch19===revision)return
   old=mode;revision=site.epoch19
   site.fabric.toggle(wheel,mode===1)
   if(alive(a)){
     site.fabric.toggle(stand,mode===1||mode===2)
     site.fabric.toggle(rim,mode===0||mode===3)
   }
   site.fabric.flush()
 }
}
function carryArt(g){
 const group=new T.Group(),mesh=rim()
 group.name='抱轮 · 两侧托举'
 group.add(mesh);g.hands.add(group)
 mesh.rotation.y=H
 group.visible=false
 for(const s of [-1,1]){
    const grip=new T.Group()
    group.add(grip)
    grip.position.set(s*.373,.218,.009)
    grip.rotation.z=s*.519
    g.scene.userData.grip29?.(grip,s,0,0,0,'edge',1.014,.235)
 }
 return {group,mesh}
}
const instructions={
  rimFind29:'蹲到轮子旁，按住 E 抬起',
  rimSet29:'带回断车旁，蹲下安装',
  tie29:'在上箍台旁核对红布',
  roster29:'查阅转送簿',
  weigh29:'打开秤单',
  cloth29:'查看拆洗架上的布头',
  return29:'解开布结'
}
export function service29({s,p,g,held,sound}){
 let art,ground,spot,carry=false,t=0,placing=false
 function drop(){
   carry=placing=false;t=0
   if(ground){ground.removeFromParent();ground=null}
   if(art)art.group.visible=false
   p.rim29=false
   if(p.parcel15==='rim29')p.parcel15=''
 }
 function stage(site,state,next){
    if(carry||ground)drop()
    if(!site||s.stage!=='huai')return
    const fixed=!!s.stats.haul29?.rimSet29
    site.parkCart29?.(state.chapter,next.kind,fixed)
    if(next.kind==='rimSet29'){
       art??=carryArt(g)
       carry=p.rim29=true;p.parcel15='rim29'
       t=0
       const car=site.repairCart29
       ground=rim();ground.visible=false
       g.scene.add(ground)
       spot=car
    }
 }
 function updateHeld(dt){
   if(!carry)return
   t=min(1,t+dt*2.211)
   const {group}=art
   group.visible=!placing
   group.position.set(.026+.007*sin(p.walk*1.36)*p.move,-.497-.173*(1-t)+.017*sin(p.walk*1.77)*p.move,-.841)
   group.rotation.set(-.282+.036*cos(s.time*2.6),.039*sin(p.walk*.811),.051*sin(p.walk)+.141*(1-t))
 }
 function task(card,q,next,site,spot,dt,tap,E,finish){
   const id=q.kind
   if(id!=='rimSet29'&&id!=='rimFind29'){
     return shiftBill29(card,q,next,p,sound,held,dt,tap,finish)
   }
   const installing=id==='rimSet29'
   const need=p.crouch<.571
   const text=installing?'推上车轴，装好铁销':'双手抬起木轮'
   if(need||!E){
      if(q.read<=.01)q.open=false
      q.read=max(0,q.read-dt*2.261)
   }else{
      if(!q.open){sound.play('grabClip',-.142,.481);q.open=true}
      q.read=min(1,q.read+dt/(installing?2.319:1.328))
   }
   if(installing&&!q.loose){
      const a=spot.car,amount=q.read
      const into=T.MathUtils.smoothstep(amount,.0,.826)
      const yaw=a.yaw??-.317
      placing=amount>.001
      art.group.visible=!placing
      ground.visible=placing
      if(placing){
        const off=(1-into)*.731
        ground.position.set(a.x+cos(yaw)*off,a.height+.447*.936+.067*sin(PI*into),a.z-sin(yaw)*off)
        ground.rotation.set(.69*(1-into),yaw,.211*(1-into),'YXZ')
        ground.scale.setScalar(.936)
      }
   }
   if(q.read>=1){
     sound.play('use',.133,.473)
     if(installing)drop()
     finish()
     return ''
   }
   if(need)return '按住 <kbd>Ctrl</kbd> 蹲下　·　'+text
   if(!E)return '按住 <kbd>E</kbd> '+text
   return (installing&&q.read>.81?'敲紧铁销':text)+'　'+round(100*q.read)+'%'
 }
 return {stage,task,drop,updateHeld}
}
export const serviceNames29=instructions
