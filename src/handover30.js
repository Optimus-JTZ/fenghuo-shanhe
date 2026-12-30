import {Vector3} from '../vendor/three.module.js'
import {safeStop22,stationRoute27,findStop22} from './stations22.js'
import {gangway30} from './landing30.js'
// Place each errand beside the tool or object it refers to. Keep its
// original ordinal: the branch scheduler, old saves and dialogue cue
// sheets all refer to that same action.
const stops={
 kiln17:[
  ['到窑口接下','taiMould','到宋家制坯台接信'],
  ['把运到窑场','taiStore','去验砖房清点送来的物资'],
  ['把水送给临时','taiCanteen','送水到窑工饭堂'],
  ['把水桶交给','taiMedic','把水桶交给西棚的救护员']
 ],
 taierzhuang:[
  ['接通被打断','taiWire','到西街联络处接通三路电话'],
  ['领取一捆电话线','taiWire','到西街联络处取备用线'],
  ['将接防消息','taiWire','从西街联络处传出接防消息'],
  ['把灯放回','taiLamp','把灯送回仁安灯房']
 ],
 lane17:[
  ['从药铺','taiHerbs','从仁安后堂取药'],
  ['沿暗巷','taiWard','沿暗巷把药交到西院'],
  ['依次核对','taiWard','在西院核对伤员次序'],
  ['把药铺里的灯','taiHerbs','到药臼旁交接值夜灯'],
  ['交接院内','taiWard','安排西院里的伤员先走'],
  ['将交接结果','taiHerbs','把两边的去向记进药铺账册'],
  ['核对接收人员','taiWard','在西院核对接收人员']
 ],
 lock17:[
  ['在驳岸边接收','taiRope','到顺水缆行取转运单'],
  ['按转运单','taiRope','按转运单分理缆行的货物'],
  ['把转运单','taiBoat','沿河去补船坞，把转运单交给船队'],
  ['把名单递到','taiBoat','把名单带到西侧的补船坞']
 ],
 north17:[
  ['到北岸码头','clerk','到船户点名处报到'],
  ['把药布、','grain','到合记米行按船号分装物资'],
  ['提起第二条','wright','到陈家修船铺取二号船的备用缆绳'],
  ['把缆绳带到','deck','越过东栈桥，把缆绳送上二号船'],
  ['跟住水势','east','在东栈桥看水势，试着收放缆绳'],
  ['到水边看清','watch','走到西栈桥尽头，认清对岸方向'],
  ['接过北岸','rescue','到后街接护站领药箱'],
  ['在出发前确认','clerk','回点名处打电话核对船数'],
  ['在船桨上','oars','到领桨棚，在木桨上写下船号'],
  ['把水交给正在','loft','赶往缝帆间，把水递给抢帆的船工'],
  ['将弹箱转送','east','把弹箱送到东栈桥的缆桩旁'],
  ['解开第一根','deck','上二号船，解开头一根缆绳'],
  ['把回船伤员','rescue','在后方接护站登记回船伤员'],
  ['接下第二批','grain','到米行领第二批补给箱'],
  ['把补给移交','east','把补给送到东栈桥的缆桩旁'],
  ['把三处要用','east','在船边按去处分好物资'],
  ['接听南岸','clerk','回点名处接南岸来电'],
  ['将桨交还','deck','把刻过记号的桨交回二号船']
 ],
 dujiang:[
  ['把缆交给','south','到西滩陈记船作交缆绳'],
  ['把桨上新刻','south','在陈记船作登记刻在桨上的船号']
 ],
 inland17:[
  ['带走接回','south','从惠泉茶棚取回登记簿'],
  ['接过随船送来','dye','到染坊取药，认准门里的靛缸'],
  ['把岸上标记','south','到惠泉茶棚交接岸标']
 ]
}
const mooring={
 east:[4.51,-39.836,'东栈桥 · 系船桩'],watch:[-4.51,-40.461,'西栈桥 · 望江'],
 deck:[4.516,-44.203,'二号船 · 桅前']
}
const usable=item=>item&&!item.broken&&!item.queued&&!item.air
export function stop30(site,pos,q){
 const jobs=stops[site?.place]
 if(!jobs)return q
 const match=jobs.find(a=>q.task.startsWith(a[0]))
 if(!match)return q
 const [,key,task]=match
 if(mooring[key]){
    const [x,z,label]=mooring[key]
    return {...q,x,z,label,task,quay30:key}
 }
 const data=key==='south'?site.south30:key==='dye'?site.dye30:site.north30?.[key]||site.tai30?.[key]
 if(!data)return q
 const {p,standing}=data
 const from=new Vector3(pos.x,0,pos.z)
 if(usable(data.q)&&safeStop22(site.area,standing.x,standing.z)&&stationRoute27(site,from,standing)){
   return {...q,x:standing.x,z:standing.z,label:p.label,task,room30:key,lot30:p.index}
 }
 // A destroyed workbench cannot lend its location to a new job. Offer a
 // reachable hand-off on the threshold, or the original open-air post.
 let door
 try{door=findStop22(site,p.index,from)?.point}catch(e){
   if(!String(e.message).includes('通道与门廊均堵塞'))throw e
   return q
 }
 if(door&&Number.isFinite(door.x+door.z)&&stationRoute27(site,from,door)){
   return {...q,x:door.x,z:door.z,label:p.label+' · 临时交接',task:'转到临时接应点　'+q.task,move30:key}
 }
 return q
}
export function atWork30(g,p,q){
 if(q.slot33==='pier33'||q.slot33==='bridgeEnd'&&!q.move30){
   const site=g.scene.userData.district19
   const surface=q.slot33==='pier33'?site.pier33:site.hai33
   return p.grounded&&surface?.surface(p.pos.x,p.pos.z)>0
 }
 if(q.quay30){
   const z=p.pos.z,y=gangway30(p.pos.x,z)
   return p.grounded&&Number.isFinite(y)&&(q.quay30==='deck'?z<=-43.042:z>-41.04)
 }
 if(!q.room30)return true
 const site=g.scene.userData.district19
 return site?.locate(p.pos.x,p.pos.z,p.pos.y)?.index===q.lot30
}

// An old save in what used to be open ground may now be in a brick
// pier. Move only a genuinely intersecting capsule, on initial import.
export function relocate30(site,pos,foot,edition){
 const updated=site&&(site.ping33||site.liao33)?33:site&&(site.heng32||site.fort32||site.han32)?32:site&&(site.luo31||site.xiang31||site.village31)?31:stops[site?.place]?30:0
 if(edition>=updated||foot>.162)return false
 const {area}=site,x=pos.x,z=pos.z
 const list=area.grid19.query(x-.305,z-.305,x+.305,z+.305,true)
 if(area.allowed19(x,z)&&!list.some(b=>!b.disabled&&!b.rayOnly&&b.min.y<1.776&&b.max.y>foot+.005&&
    b.min.x<x+.3049&&b.max.x>x-.3049&&b.min.z<z+.3049&&b.max.z>z-.3049))return false
 const from=new Vector3(0,0,10),stop=new Vector3()
 for(let n=1;n<=132;n++){
    const radius=.138*n,num=4+Math.ceil(radius*14)
    for(let j=0;j<num;j++){
       const a=j*2*Math.PI/num
       stop.set(x+Math.cos(a)*radius,0,z+Math.sin(a)*radius)
       if(!safeStop22(area,stop.x,stop.z)||!stationRoute27(site,from,stop))continue
       pos.x=stop.x;pos.z=stop.z
       return true
    }
 }
 return false
}
