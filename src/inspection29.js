import {useBoat33,boatNames33} from './boatDesk33.js'
import {spot33} from './handover33.js'
import {spot32} from './handover32.js'
import {useHan32,hanNames32} from './hanDesk32.js'
import {useHeng32,hengNames32} from './hengDesk32.js'
import {useStudy31,studies31} from './table31.js'
import {station31,syncKey31} from './handover31.js'
import {contact29} from './fingerprint29.js'
import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {service29,serviceNames29} from './workyard29.js'
import {inkInput29} from './ink29.js'
import {ticketSheet29} from './stub29.js'
import {chalk} from './indoor27.js'
import {safeStop22,findStop22} from './stations22.js'
const {sin,cos,abs,max,min,hypot,ceil,round,PI}=Math,H=PI/2,V=T.Vector3
const ease=t=>t*t*(3-2*t)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const idle=q=>q&&!q.broken&&!q.queued&&!q.air
const stageNames={...boatNames33,...hanNames32,...hengNames32,...studies31,...serviceNames29,van29:'手套',bowl29:'粗瓷碗',stub29:'半张存根',chalk29:'粉笔',rubbing29:'木版',cab29:'交班簿',token29:'铜牌',leftbox29:'寄物牌',mountain29:'黑板',eraser29:'旧粉笔印',names29:'归队名册'}
function hands29(g,key){
 const root=new T.Group(),object=prop19(key),bowl=key==='bowl29'
 const pivot=new T.Group(),mesh=new T.Mesh(object.g,object.mat)
 mesh.position.y=bowl?-.054:-.035
 mesh.castShadow=mesh.receiveShadow=true
 pivot.add(mesh);root.add(pivot)
 const hold=g.scene.userData.grip29
 const palms=[]
 for(const s of [-1,1]){
   const a=new T.Group()
   root.add(a)
   hold(a,s,(bowl?.139:.154)*s,-.017,.062,'edge',1.017,.781)
   const [hand,sleeve]=a.children[0].children
   palms.push({hand,sleeve,wrist:new V(),reach:new V(),forward:new V(0,0,1)})
 }
 root.name=bowl?'翻碗 · 工号':'翻找 · 棉手闷子'
 root.visible=false;g.hands.add(root)
 return {root,pivot,palms,bowl}
}
function handle(art,progress,angle,t){
 const {root,pivot,palms,bowl}=art
 root.visible=progress>0
 if(!root.visible)return
 const f=ease(progress),r=ease(angle)
 root.position.set(-.007+.002*sin(3.47*t),-.651+.607*f+.002*sin(4.13*t),-.648+f*(bowl?.116:.104))
 root.rotation.set(-.192*(1-f)+.009*cos(t),.047*(1-r),-.036+.009*sin(2.144*t))
 pivot.rotation.set(bowl?.614-r*2.136:1.036+.261*r,0,0)
 // The contact frames come from the actual right-hand grasp and splay
 // morphs. Reflect the local palm only once. The sleeve is anchored at
 // the wrist and aimed continuously toward the elbow as the dish turns.
 const seq=bowl?contact29.bowl:contact29.mitt
 const n=r*(seq.length-1),i=Math.floor(n)
 const A=seq[i],B=seq[min(seq.length-1,i+1)],weight=n-i
 const part=k=>A[k]+(B[k]-A[k])*weight
 for(const {hand,sleeve,wrist,reach,forward}of palms){
   hand.position.set(part(0)/1.017,part(1)/1.017,part(2)/1.017)
   hand.rotation.set(part(3),part(4),part(5),'XYZ')
   for(const node of hand.children)if(node.morphTargetInfluences){
     node.morphTargetInfluences[6]=1-part(6)
     node.morphTargetInfluences[7]=part(6)
   }
   wrist.set(49,-28,55).applyQuaternion(hand.quaternion).add(hand.position)
   reach.set(392,-287,348).sub(wrist).normalize()
   sleeve.position.copy(wrist).addScaledVector(reach,-15)
   sleeve.quaternion.setFromUnitVectors(forward,reach)
 }
}
function write29(site,amount){
 const board=site?.chalk29
 if(!board||!idle(board.q))return
 const level=round(42*amount)
 if(board.shown===level)return
 const material=board.display.batch.mat
 const paper=material.map.image
 const c=paper.getContext('2d')
 if(!board.before){
   const copy=document.createElement('canvas')
   copy.width=paper.width;copy.height=paper.height
   copy.getContext('2d').drawImage(paper,0,0)
   board.before=copy
   const updated=chalk({site},['橋北值房','夜班　老白','巡線工　鄭有田','燈已收回','十七號　到'])
   board.after=updated.map.image
   updated.map.dispose();updated.dispose()
 }
 c.drawImage(board.before,0,0)
 if(level>0){
   for(let j=0;j<4;j++){
     const f=T.MathUtils.clamp((level-.25)/10.35-j,0,1)
     if(f<=0)break
     const width=paper.width*max(.00001,f),y=194+j*115
     c.drawImage(board.after,0,y,width,115,0,y,width,115)
   }
 }
 board.shown=level;material.map.needsUpdate=true
}
export function inspection29({s,p,g,held,sound,note,finish}){
 const card=document.getElementById('stub29')
 const work=service29({s,p,g,held,sound})
 const objects={},eye=new V(),body=new V(),place=new V(),mark=new V()
 let site=null,task=null,store=null,q=null,frame=null,goal=null,art=null
 function switchProp(visible){
   if(store?.q&&!store.q.broken&&!store.q.air){
     const record=store.bowl||store.mitt
     if(record)site.fabric.toggle(record,visible)
   }
 }
 function release(){
   if(card)card.hidden=true
   work.drop()
   if(art){
     art.root.visible=false
     g.weapon.root.visible=true
     switchProp(task?.kind==='bowl29'||!s.stats?.mittens29)
   }
   if(task){p.post17=false;p.inspect23=0}
   if(frame)frame.search29=null
   task=frame=store=art=site=goal=q=null
 }
 function start(state,next,target){
   release()
   site=g.scene.userData.district19
   work.stage(site,state,next)
   syncKey31(site,s)
   if(!site?.telegraph29&&!next.ink29&&!next.service29&&!next.study31&&!next.study32&&!next.study33)return
   if(next.kind==='stub29')card.setAttribute('aria-label','行李房寄存票')
   if(idle(site.mittens29?.q))site.fabric.toggle(site.mittens29.mitt,!s.stats.mittens29)
   write29(site,s.stats.blackboard29?1:0)
   if(!next.scene29)return
   task=next;frame=state;goal=target
   if(task.study33||task.study32||task.study31)task.caption31=task.task
   store=next.study33?spot33(site,next.fixture):next.study32?spot32(site,next.fixture):next.study31?station31(site,next.fixture):next.kind==='van29'?site.mittens29:site[next.fixture||next.kind]
   const i=(state.seed>>>0)%3,j=state.seed&8?1:2
   const order=[0,1,2];order[i]=0;order[(i+1)%3]=j;order[(i+2)%3]=3-j
   q=frame.search29={kind:next.kind,score:0,selected:-1,wrong:0,lock:held('KeyE'),digit:true,fold29:order,solved:false,
     lift:0,turn:0,read:0,open:false,near:false,loose:false,done:false,target:new V(),rev:-1,focus:0}
   if(next.kind==='bowl29'||next.kind==='van29'){
     const name=next.kind==='bowl29'?'bowl29':'mitt29'
     art=objects[name]??=hands29(g,name)
   }
   choose()
 }
 function choose(){
   q.rev=site.damage.revision;q.loose=false
   body.set(p.pos.x,p.foot,p.pos.z)
   const van=task.cab29?site.engine29:task.kind==='van29'?site.vans29?.[1]:null
   // A saved position can be on a platform which is intentionally
   // excluded from the ground grid. Use the nearest landing when testing
   // the outdoor graph, without moving the player or the interaction.
   let aboard=false
   for(const carriage of site.vans29||[]){
     const dx=body.x-carriage.x,dz=body.z-carriage.z
     const entry=carriage.entry29??carriage.z
     if(!(abs(dx)<1.911&&abs(dz)<5.346||abs(dx)<3.751&&abs(body.z-entry)<1.243))continue
     aboard=carriage===van&&abs(dx)<1.448&&abs(dz)<4.918&&p.foot>carriage.pad-.176
     body.set(carriage.x+(dx<0?-4.019:4.019),0,entry)
     break
   }
   if(van){
     q.van=van
     const slots=van.jumps.map((b,i)=>({b,i,point:new V(van.x+(i?1:-1)*4.019,0,van.entry29??van.z)}))
       .sort((a,b)=>dist(a.point,body)-dist(b.point,body))
     const candidate=aboard?slots.find(a=>idle(a.b))||slots[0]:slots.find(a=>idle(a.b)&&site.hunt.map.path(body,a.point)?.length)
     if(candidate&&idle(store.q)){
       q.gate=candidate.point;q.side=candidate.i?1:-1
       q.target.copy(q.gate);goal.copy(q.gate).setY(.878)
       return
     }
   }else if((store?.ground29||idle(store?.q))&&safeStop22(site.area,store.standing.x,store.standing.z,.337)){
     const trail=site.hunt.map.path(body,store.standing)
     if(trail?.length&&dist(trail.at(-1),store.standing)<.463){
       q.target.copy(store.standing)
       if(task.study33||task.study32||task.study31){s.goal[0]=task.label;s.goal[1]=task.task=task.caption31}
       goal.copy(q.target).setY(1.109);return
     }
   }
   const safe=task.service29?'pump29':task.cab29?'points29':'freight29'
   const point=site.plots.findIndex(b=>b.trade===safe)
   const dest=findStop22(site,store?.p?.index??max(0,point),body)
   q.loose=true;q.target.copy(dest.point);goal.copy(q.target).setY(.786)
   s.goal[0]=van?'行李房 · 抢出的工具袋':dest.p.label+' · 临时交接'
   if(task.service29){
     s.goal[0]=dest.p.label+' · 临时交接'
     task.task=s.goal[1]=task.kind==='rimSet29'?'断车受损，把木轮装上水车棚的备用车架':task.kind==='rimFind29'?'到水车棚领备用木轮':'原处受损，找临时交接员办好交接'
   }else if(task.cab29){
     s.goal[0]='扳道房 · 备用交班簿'
     task.task=s.goal[1]='司机室受损，去扳道房查副本'
   }else if(task.study32||task.study33){
     s.goal[1]=task.task='在备用交接处办理　'+stageNames[task.kind]
   }else if(task.study31){
     s.goal[1]=task.task=({
       mapFold31:'到临时接应点，展开转移出的油布图',breakMap31:'在备用桌上标回断线的位置',
       wardKey31:'到临时接应点，收下药铺托人送出的钥匙',
       returnKey31:'在接防处把铜钥匙交还，认准门板上的旧印',
       bell31:'到临时接应点找何师傅领铃',warm31:'把湿透的值夜条移到备用火盆边',
       silence31:'在接应点把铜铃还给何师傅，别吵醒他们'
     })[task.kind]
   }else if(task.ink29){
     task.task=s.goal[1]=({rubbing29:'用师傅抢出来的小版补印交接票',token29:'在临时联络处比对两枚铜牌',leftbox29:'在抢出的行李里找出月牙印',mountain29:'在票背照着范师傅的笔顺练字',eraser29:'擦净抢出来的那块黑板',names29:'在临时救护点写好自己的名字'})[task.kind]
   }else if(van)task.task=s.goal[1]='车厢受损，去行李房查验抢出的工具袋'
   else if(task.kind==='chalk29')task.task=s.goal[1]='值房受损，把名字补到登记纸上'
 }
 function finishNow(){
   if(q.done)return
   q.done=true
   const kind=task.kind
   if(task.service29)(s.stats.haul29??={})[kind]=true
   if(task.study33)(s.stats.study33??={})[kind]=true
   if(task.study32)(s.stats.study32??={})[kind]=true
   if(task.ink29)(s.stats.ink29??={})[kind]=true
   if(task.study31){
     (s.stats.study31??={})[kind]=true
     syncKey31(site,s)
   }
   if(kind==='stub29')s.stats.ticket29=147
   if(kind==='bowl29')s.stats.number29=17
   if(kind==='van29')s.stats.mittens29=true
   if(kind==='chalk29')s.stats.blackboard29=true
   release();finish()
 }
 function inspectTicket(dt,E,tap){
   if(!q.open){
      if(!tap)return '<kbd>E</kbd> 从格子里取下三张存根'
      q.open=true;q.digit=true
      sound.play('leaf22',-.07,.61);ticketSheet29(card,q)
   }
   card.hidden=false;p.post17=true
   if(q.wrong>0){
     q.wrong=max(0,q.wrong-dt)
     if(!q.wrong)ticketSheet29(card,q)
   }
   const num=held('Digit1')?0:held('Digit2')?1:held('Digit3')?2:-1
   if(num<0)q.digit=false
   if(num>=0&&!q.digit&&!q.solved){
     q.digit=true;q.selected=num;q.wrong=0;sound.play('leaf22',.07,.364)
     ticketSheet29(card,q)
   }
   if(tap&&q.solved){finishNow();return ''}
   if(tap&&q.selected>=0){
     if(q.fold29[q.selected]===0){
        q.solved=true;sound.play('use',0,.57)
     }else{q.wrong=1.333;sound.play('leaf22',.12,.31)}
     ticketSheet29(card,q)
   }
   return ''
 }
 function readObject(dt,E,tap){
   const bowl=task.kind==='bowl29'
   if(q.retiring){
     q.retiring=min(1,q.retiring+dt/(bowl?.971:.667))
     const n=q.retiring
     q.lift=1-T.MathUtils.smoothstep(n,.216,1)
     q.turn=bowl?1-T.MathUtils.smoothstep(n,.0,.751):1-n*.694
     handle(art,q.lift,q.turn,s.time)
     if(n===1)finishNow()
     return ''
   }
   if(!q.open){
     if(!tap)return bowl?'<kbd>E</kbd> 端起窗下的碗':'<kbd>E</kbd> 从卷线架旁取下手套'
     q.open=true;p.post17=true
     sound.play('use',-.101,.466)
     switchProp(false);g.weapon.root.visible=false
   }
   const turning=bowl?p.focus:p.crouch>.61
   q.lift=min(1,q.lift+dt*1.997)
   if(q.lift>.71)q.turn=T.MathUtils.clamp(q.turn+(turning||q.solved?1:-1)*1.641*dt,0,1)
   if(q.turn>.95)q.read+=dt
   if(!q.solved&&q.read>.57){
     q.solved=true;sound.play('use',0,.331)
   }
   handle(art,q.lift,q.turn,s.time)
   if(q.solved){
     if(tap){q.retiring=.001;return ''}
     return bowl?'碗底写着「17」　·　郑有田的　　<kbd>E</kbd> 放回去':'套袖里有一段断线　　<kbd>E</kbd> 收下手套'
   }
   if(q.lift<.74)return ''
   return bowl?'按住鼠标右键，翻看碗底　'+round(q.turn*100)+'%':'按住 <kbd>Ctrl</kbd> 蹲下细看破口　'+round(q.turn*100)+'%'
 }
 function tick(dt){
   if(!q)return ''
   work.updateHeld(dt)
   const E=held('KeyE')||held('Enter'),tap=E&&!q.lock
   q.lock=E
   if(s.map||s.travel||s.job27?.active||s.done){
     card.hidden=true
     if(q.writing){q.inkX=q.inkY=0;q.drag=false}
     if(q.open){p.post17=false;if(art){art.root.visible=false;g.weapon.root.visible=true}}
     return ''
   }
   if(q.rev!==site.damage.revision&&!q.open)choose()
   const base=(task.cab29||task.kind==='van29')&&!q.loose
   if(base){
     const {x,z,pad,entry29=z}=q.van
     q.boarded=abs(p.pos.x-x)<1.414&&abs(p.pos.z-z)<4.917&&p.foot>pad-.167
     if(q.boarded){
       q.target.copy(store.standing);goal.copy(store.eye)
     }else{
       q.target.copy(q.gate);goal.copy(q.gate).setY(1.026)
       if(abs(p.pos.x-x)<4.854&&abs(p.pos.z-entry29)<1.236){
          goal.set(x,1.696,entry29)
          if(!q.open)return task.cab29?'沿跳板进司机室，找后窗下的夹板':'沿跳板进车厢，往卷线架那头找'
       }
     }
   }
   const free=q.loose||base||site.locate(p.pos.x,p.pos.z,p.pos.y)===store.p
   const near=free&&dist(p.pos,q.target)<1.472&&p.grounded&&(base?q.boarded:abs(p.foot)<.22)
   let sight=near
   if(near&&!q.loose){
     eye.copy(store.eye)
     const delta=place.subVectors(eye,p.pos),len=delta.length(),hit={}
     sight=g.wallDistance(p.pos,delta.normalize(),len,hit)>len-.059||hit.surface?.part19===store.q
   }
   q.near=near&&sight
   if(!q.near){
     card.hidden=true;p.post17=false
     if(q.open&&art){
       switchProp(true);g.weapon.root.visible=true;art.root.visible=false
       q.lift=q.turn=0
     }
     q.open=q.writing=q.drag=false
     return ''
   }
   if(task.service29)return work.task(card,q,task,site,store,dt,tap,E,finishNow)
   if(task.study33)return useBoat33(card,task,q,p,sound,held,finishNow,dt,tap)
   if(task.study32)return (hengNames32[task.kind]?useHeng32:useHan32)(card,task,q,p,sound,held,finishNow,dt,tap,s.stats)
   if(task.study31)return useStudy31(card,task,q,p,sound,held,finishNow,dt,tap)
   if(task.ink29)return inkInput29(card,task,q,p,sound,held,finishNow,dt,tap)
   if(task.kind==='stub29')return inspectTicket(dt,E,tap)
   if(art){if(q.open){art.root.visible=true;g.weapon.root.visible=false;p.post17=true}return readObject(dt,E,tap)}
   if(!E)return '<kbd>E</kbd> 按住粉笔，补上归班人的工号'
   if(!q.open){q.open=true;sound.play('use',0,.381)}
   q.read=min(1,q.read+dt*.366)
   write29(site,q.read)
   if(q.read===1){finishNow();return ''}
   return '正在登记　·　十七号　郑有田　'+round(q.read*100)+'%'
 }
 function marker(draw){
   if(!q)return
   if(q.near||q.open){draw();return}
   const van=(task.cab29||task.kind==='van29')&&!q.loose
   const support=van&&!q.boarded&&abs(p.pos.x-q.van.x)<4.936&&abs(p.pos.z-(q.van.entry29??q.van.z))<1.256
   if(support){draw(goal,task.cab29?'登上司机室':'进棚车');return}
   if(!q.loose&&(!van||q.boarded)&&dist(p.pos,q.target)<3.211){
      const room=van||site.locate(p.pos.x,p.pos.z,p.pos.y)===store.p
      if(room){draw(store.eye,stageNames[task.kind]);return}
   }
   const path=site.hunt.map.path(body.set(p.pos.x,p.foot,p.pos.z),q.target)
   const point=path?.find(a=>dist(a,body)>1.346)
   if(point&&dist(point,q.target)>.933){
     draw(mark.copy(point).setY(point.y+1.107),s.goal[0]+' · 转角')
   }else draw(goal,s.goal[0])
 }
 return {start,release,tick,marker}
}
