import * as T from '../vendor/three.module.js'
import {readCase22} from './casebook22.js'
import {prop19} from './set19.js'
import {findStop22,lineModel22,sign22,safeStop22,stationRoute27} from './stations22.js'
const {cos,sin,hypot,abs,round,min,max}=Math,V=T.Vector3
const clamp=(x,a,b)=>x<a?a:x>b?b:x
const titles={bell:'接应铃',reel:'接通线路',seal:'核对存根'}
const tool={bell:'bell22',reel:'teleset22',seal:'file22'}
const numeral=['〇','一','二','三']
function stationModel22(kind){
 const group=new T.Group()
 const part=prop19(tool[kind]),model=new T.Mesh(part.g,part.mat)
 model.position.set(-part.u,.023,-part.v)
 group.add(model)
 group.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 group.name=titles[kind]
 return group
}
export function action22({s,p,g,sound,held,note}){
 const ui=document.getElementById('duty15'),cable=lineModel22()
 const kits={},ref=new V(),eye=new V(),cursor=new V(),anchor=new V()
 g.scene.add(cable.line)
 let d,item,site,owner,model,sign,goal,last='',job,area
 function reset(){
   if(!d)return
   if(model)model.visible=false
   if(item.kind==='reel')cable.clear()
   ui.hidden=true;last='';ui.innerHTML=''
   p.post17=false;p.braced17=false
   if(owner)owner.work22=null
   d=null;item=null
 }
 const badge=()=> (d.index+1)+' / '+item.stops22.length
 function position(){
   const index=item.stops22[d.index]
   const a=findStop22(site,index,p.pos)
   goal.copy(a.point).setY(.951)
   job=d.stop=a
   d.place=a.p.label+(a.inside?'':' · '+a.side)
   d.guide=null;d.plan=-1;d.history=null;d.signpost=null
   area=a.inside?a.p:null
   sign=d.sign=sign22(owner.seed,owner.step,index,d.index)
   if(item.pages)sign=d.sign=readCase22(item.pages[d.index],sign.answer)
   d.lock=true;d.ready=false;d.wait=.22;d.serial=0;d.effort=0;d.listen=0;d.timer=0;d.wrong=0
   model.visible=!a.desk
   model.position.copy(a.point).setY(.017)
   model.rotation.y=Math.atan2(a.dx,a.dz)
   d.target=job.point;d.near=false;d.verify=site.damage.revision
   s.goal[0]=d.place;s.goal[1]=item.task
 }
 function start(q,r,point){
   reset()
   owner=r;site=g.scene.userData.district19;goal=point;item=q
   d=r.work22={index:0,complete:false,reel:0,snag:0,taut:false,length:0,turn:0,clack:0}
   if(!kits[q.kind]){
      kits[q.kind]=stationModel22(q.kind);g.scene.add(kits[q.kind])
   }
   model=kits[q.kind];model.visible=true
   position()
 }
 function panel(head,msg,help,amount=0){
   const out='<small>'+head+'</small><b>'+msg+'</b><span>'+help+'</span><i style="--u:'+round(100*clamp(amount,0,1))+'%"></i>'
   if(out!==last)ui.innerHTML=last=out
   ui.hidden=!!s.map
 }
 function accept(){
   const message=d.place+'　·　'+(item.kind==='seal'?'点交无误':item.kind==='bell'?'听到回铃':'线路已通')
   if(item.kind==='bell')sound.play('bell22',0,.74)
   else sound.play(item.kind==='reel'?'splice22':'leaf22',0,.84)
   d.index++
   if(d.index===item.stops22.length){d.complete=true;return}
   if(item.kind==='reel'){
     const A=ref.copy(p.pos).setY(p.foot)
     if(d.index===1)cable.add(A,true)
     cable.add(A,false,true)
     anchor.copy(A);d.since=.586
   }
   position();note(message+'　→　'+d.place,2.16)
 }
 function wire(dt,near,press,head){
   if(d.index>0){
     const here=ref.copy(p.pos).setY(p.foot)
     const delta=anchor.distanceTo(here)
     const rate=delta/max(.0001,dt)
     d.length+=delta;anchor.copy(here)
     if(delta>.002)cable.add(here)
     // Walking pays out normally. At a sustained sprint the spool binds.
     d.since-=dt
     if(!d.taut){
       const strained=d.since<0&&rate>4.71
       d.reel=clamp(d.reel+dt*(strained?.643:-.801),0,1)
       if(d.reel===1){d.taut=true;d.since=.262;d.slow=0;note('线轴咬住了，停下松线',2.11)}
     }
     if(d.taut){
       d.slow=clamp(d.slow+(press&&p.grounded&&p.move<.27?dt:-dt),0,1.12)
       panel('线轴卡住　·　'+round(d.length)+' 米','停下，按住 E 松线','步行即可放线，长时间奔跑会卡轴',d.slow/1.12)
       if(d.slow>=1.12){d.taut=false;d.reel=.11;sound.play('rope',.13,.702);d.since=.62}
       return
     }
     if(delta>.013&&d.length-d.clack>.987){d.clack=d.length;sound.play('spool22',.24,.267)}
   }
   if(!near){
     d.effort=0
     if(!d.index)ui.hidden=true
     else panel('线路　'+badge()+'　·　'+round(d.length)+' 米',d.reel>.6?'松开疾跑，等线轴回转':'接到「'+d.place+'」',job.desk?(job.desk.caption?'穿过枕木门　·　找到靠墙的总机':'从堂屋进东间　·　找到靠窗的总机'):job.inside?'沿路步行放线　·　进屋找电话机':'沿路步行放线　·　到标记处接线',d.reel)
     return
   }
   d.effort=clamp(d.effort+dt*(press&&p.move<.38?1:-.9),0,1.36)
   panel(head,'按住 E '+(job.desk?'把插头压进总机':d.index?'接上来线':'取线轴，夹住线头'),'站稳再接线　·　步行放线',d.effort/1.36)
   if(d.effort>=1.36)accept()
 }
 function update(dt){
   if(!d||d.complete)return
   if(d.verify!==site.damage.revision){
      d.verify=site.damage.revision
      if(job.desk?.q.broken||!safeStop22(site.area,job.point.x,job.point.z,.393)||
        !d.near&&p.grounded&&p.foot<.17&&!stationRoute27(site,p.pos,job.point))position()
   }
   d.timer+=dt;d.wrong=max(0,d.wrong-dt)
   const deltaX=goal.x-p.pos.x,deltaZ=goal.z-p.pos.z,dist=hypot(deltaX,deltaZ)
   const x=deltaX*cos(p.yaw)-deltaZ*sin(p.yaw),f=-deltaX*sin(p.yaw)-deltaZ*cos(p.yaw)
   const head=titles[item.kind]+'　'+badge()+'　·　'+d.place
   const inside=!area||site.locate(p.pos.x,p.pos.z,p.pos.y)===area
   if(job.desk)eye.copy(job.desk.eye)
   else eye.copy(goal).setY(.427)
   const near=d.near=inside&&dist<1.762&&abs(p.foot)<.235&&p.grounded&&
     (g.sight(p.pos,eye)||!job.desk&&g.sight(p.pos,eye.setY(.195))||dist<.389&&safeStop22(site.area,goal.x,goal.z,.399))
   const key=held('Digit1')?1:held('Digit2')?2:held('Digit3')?3:0
   if(!key)d.lock=false
   if(item.kind==='reel'){wire(dt,near,held('KeyE')||held('Enter'),head);return}
   if(item.kind==='bell'){
      d.wait-=dt
      if(d.wait<=0){
        sound.play('bell22',clamp(x/max(.6,dist),-.93,.93),clamp(6.37/(4+dist),.269,.99)*(f<0?.75:1))
        d.serial++
        if(d.serial>=sign.count){d.serial=0;d.wait=1.734}
        else d.wait=.354
      }
      if(!near){
        d.listen=0;d.ready=false
        const direction=f<-.536*dist?'身后':abs(x)<.23*dist?'正前方':x<0?'左边':'右边'
        if(dist<14.2||p.crouch>.58)panel(head,'铃声在'+direction,'进屋靠近铜铃，蹲下听清响了几声')
        else ui.hidden=true
        return
      }
      const quiet=p.crouch>.633&&p.move<.255
      d.listen=clamp(d.listen+(quiet?dt:-dt*1.2),0,1.49)
      if(d.listen>=1.49)d.ready=true
      if(!d.ready){
        panel(head,quiet?'听完这一轮铃声':'蹲下，停稳脚步','按住 Ctrl 或按 C　·　按同样的次数应铃',d.listen/1.49)
        return
      }
      panel(head,d.wrong?'对面又敲了一遍':'听到'+numeral[sign.count]+'声，回铃','<kbd>1</kbd> 一声　　 <kbd>2</kbd> 两声　　 <kbd>3</kbd> 三声',1)
   }else{
      if(!near){d.ready=false;ui.hidden=true;return}
      d.ready=true
      const buttons=sign.rows.map((x,i)=>'<kbd>'+(i+1)+'</kbd> '+x).join('　　 ')
      if(sign.clue)panel(head,d.wrong?'跟存根对不上，再想一想':sign.title,'<span class="excerpt22">'+sign.clue+'</span>'+buttons,d.index/item.count)
      else panel(head,d.wrong?'字号不符，再核对一次':'存根　「'+sign.good+'」',buttons,0)
   }
   if(!d.lock&&key&&!d.wrong){
      d.lock=true
      if(key===(item.kind==='bell'?sign.count:sign.answer)){accept();return}
      d.wrong=1.162;sound.play('spool22',0,.41)
   }
 }
 function marker22(marker){
   if(!d||d.complete||d.near){marker();return}
   const dest=job.point
   const near=hypot(p.pos.x-dest.x,p.pos.z-dest.z)<6.879
   if(p.foot>.363||near&&(!area||site.locate(p.pos.x,p.pos.z,p.pos.y)!==area)){
     if(s.time>d.plan||d.history!==site.damage.revision||!d.guide){
       const from=ref.copy(p.pos).setY(p.foot)
       const path=site.hunt.map.path(from,dest)
       d.plan=s.time+.368;d.history=site.damage.revision
       d.guide=path?.find(n=>n.distanceTo(from)>1.268)||path?.at(-1)||null
     }
     if(d.guide){
       cursor.copy(d.guide)
       const flight=!!cursor.flight19||!!d.guide.flight19||p.onStairs
       const label=p.foot>.363?(flight?'沿楼梯下楼':'去一楼')+' · '+d.place:d.place+' · '+job.side
       cursor.y+=1.216
       marker(cursor,label);return
     }
   }
   if(near&&job.inside&&site.locate(p.pos.x,p.pos.z,p.pos.y)!==job.p&&
     hypot(p.pos.x-job.approach.x,p.pos.z-job.approach.z)>1.15){
      marker(cursor.copy(job.approach).setY(1.28),d.place+' · 门口')
   }else marker(job.desk?.eye||goal,d.place+' · '+(p.foot>.363?'一楼':job.side))
 }
 return {start,reset,update,marker:marker22}
}
