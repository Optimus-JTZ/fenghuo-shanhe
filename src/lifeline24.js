import * as T from '../vendor/three.module.js'
import {cross24,makeCross24} from './scramble24.js'
import {findStop22,safeStop22} from './stations22.js'
import {register24,referral24,wards24,shortage24} from './distribution24.js'
import {room24,finale24,foothold24,wardSpace24,transport24} from './clinic24.js'
import {stock24,bundle24} from './drop24.js'
const {sin,cos,hypot,abs,min,max,PI,round}=Math,V=T.Vector3
const clamp=x=>max(0,min(x,1))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const sm=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b)
export const custom24=q=>['beds24','drop24','bell24','lift24'].includes(q?.kind)
export function relief24({s,g,p,sound,held,note,allies}){
 const ui=document.getElementById('duty15')
 const cast=new Map(),place=new V(),eye=new V(),hook=new V()
 let plane,bedstead,desk,wall,cargo,man,restore=null
 let d=null,r,q,site,goal,last='',book,save
 function reset(){
    if(!d)return
    if(plane)plane.root.visible=false
    if(cargo)for(const a of cargo)a.root.visible=false
    if(man)man.root.visible=false
    if(restore){restore.root.visible=restore.live;restore=null}
    if(bedstead)bedstead.root.visible=false
    if(desk)desk.root.visible=false
    if(wall)wall.visible=false
    man=null;ui.hidden=true;ui.innerHTML=last=''
    r.shift24=null;d=null;s.hold=0;p.parcel15='';p.frame24=null
 }
 function panel(head,msg,help,amount=0,body=''){
   const out='<small>'+head+'</small><b>'+msg+'</b>'+(body?'<span class="excerpt22">'+body+'</span>':'')+'<span>'+help+'</span><i style="--u:'+round(100*clamp(amount))+'%"></i>'
   if(out!==last)ui.innerHTML=last=out
   ui.hidden=!!s.map
 }
 function show(seed){
   if(man)man.root.visible=false
   if(!cast.has(seed))cast.set(seed,g.soldier('ally',seed))
   man=cast.get(seed);man.setYear16(1944,false)
   man.root.visible=true
   return man
 }
 function point(x,z,y=.99,title=q.label){
   goal.set(x,y,z);s.goal[0]=title
   d.target=goal;d.guide=null;d.plan=0;d.revision=site.damage.revision
   d.effort=0;d.ready=false;d.lock=true;d.fault=0
 }
 function queue(){
   if(bedstead)bedstead.root.visible=false
   d.person=q.patients[d.index]
   d.form=referral24(d.person,r.seed,book)
   d.room=null;d.door=null;d.phase='read';d.guide=null
   const side=d.index%2===1?-1:1
   const x=d.index?side*2.24:q.x,z=d.index?9.83:q.z
   point(x,z,1.14,'接诊处')
   d.confirm=false
 }
 function admitted(){
   const row=wards24[d.form.room]
   const door=d.door=findStop22(site,row[0],p.pos)
   point(door.point.x,door.point.z,.873,row[1])
   d.room=door.inside?door.p:null;d.phase='bring'
   if(!bedstead)bedstead=room24(g)
   d.space=bedstead.set(site,door,d.form.bed)
   p.parcel15='letters'
   s.goal[1]='带着床号去'+row[1]+'　'+d.form.bed+' 床'
 }
 function start(item,owner,target,checkpoint){
    reset();q=item;r=owner;goal=target;site=g.scene.userData.district19
    book=register24(s);save=checkpoint
    d=r.shift24={kind:q.kind,index:0,effort:0,phase:'',near:false,complete:false,age:0,lean:0,lock:true,fault:0,plan:0}
    point(q.x,q.z)
    if(q.kind==='beds24'){
       d.index=min(q.patients.length-1,Math.max(0,q.patients.findIndex(id=>!book.beds?.[id])))
       queue()
    }else if(q.kind==='drop24'){
       cargo??=[0,1,2].map(i=>bundle24(g,i))
       d.crates=cargo;d.index=book.cargo.length
       for(const a of cargo){
         a.spawn(site,r.seed)
         a.ground=a.stored=book.cargo.includes(a.index)
         a.root.visible=!a.stored
       }
       plane??=transport24(g)
       if(d.index)d.age=7.4
       else sound.play('flyBy',-.91,.902)
       plane.arrive(d.age)
       const priority=shortage24(s)
       const wanted=priority===1?1:priority===2?2:0
       choose(cargo[wanted].stored?cargo.find(a=>!a.stored):cargo[wanted])
    }else if(q.kind==='lift24'){
       wall??=foothold24(g);wall.visible=true
       wall.position.set(q.x,0,q.z-1.478)
       show(145);restore=allies[0]
       d.phase='set';d.pose=0;d.mount=makeCross24()
       point(q.x,q.z,1,'土坎')
    }else{
       const door=findStop22(site,0,p.pos)
       const here=wardSpace24(site,door)
       d.door=door;d.room=door.inside?door.p:null
       desk??=finale24(g);desk.root.visible=true
       desk.root.position.set(here?.x??door.point.x,.013,here?.z??door.point.z)
       desk.root.rotation.y=0
       desk.move(0,0);show(137)
       d.phase='open'
       point(desk.root.position.x,desk.root.position.z,.993,'何师傅')
       d.target=new V(goal.x,1.217,goal.z+.983)
    }
 }
 function choose(a){
    if(!a)return
    d.chosen=a.index;d.effort=0
    point(a.anchor.x,a.anchor.z,.916,stock24[a.index][0])
 }
 function beds(dt,key,accept){
   const f=d.form,i=d.index,row=wards24[f.room]
   const isReading=d.phase==='read'
   if(!isReading&&d.revision!==site.damage.revision)admitted()
   const correctRoom=!d.room||site.locate(p.pos.x,p.pos.z,p.pos.y)===d.room
   const near=d.near=correctRoom&&distance(p.pos,goal)<1.711&&abs(p.foot)<.228&&p.grounded&&
     (isReading||g.sight(p.pos,eye.copy(goal).setY(.473))||distance(p.pos,goal)<.616)
   if(!near){d.effort=0;ui.hidden=true;return}
   const head=(isReading?'转送条':'送入病房')+'　·　'+(i+1)+' / '+q.patients.length
   if(isReading){
      d.ready=true
      if(key&&!d.lock&&d.fault<=0){
        d.lock=true
        if(key===f.answer){sound.play('leaf22',-.122,.672);ui.hidden=true;admitted();return}
        d.fault=1.044;sound.play('spool22',-.04,.317)
      }
      const keys=f.rows.map((u,j)=>'<kbd>'+(j+1)+'</kbd> '+wards24[u][1]+' · '+wards24[u][3]).join('　　 ')
      panel(head,d.fault>0?'单子没对上，再看看门和人':f.name+'　／　'+f.clue,keys,i/q.patients.length,
        d.fault>0?'抬担架的要走宽门。换药找看护，能走的去课室。':'送到哪间屋里？')
   }else{
      d.effort=accept?d.effort+dt:0
      panel(head,f.name+'　·　'+row[1]+'　'+f.bed+' 床','按住 <kbd>E</kbd> 对上床号，把条子交给看护',d.effort/1.562)
      if(d.effort>=1.562){
        book.beds[d.person]={room:f.room,bed:f.bed,name:f.name}
        d.index++;p.parcel15=''
        sound.play('leaf22',.14,.81)
        if(d.index===q.patients.length){d.complete=true;return}
        note(f.name+'　·　'+f.bed+' 床　　再回接诊处',2.66)
        ui.hidden=true;queue();s.goal[1]=q.task;save()
      }
   }
 }
 function supplies(dt,key,accept){
   plane.arrive(d.age)
   let nearest=null,best=1.763
   for(const a of cargo){
      if(a.stored)continue
      const down=a.ground
      a.tick(d.age)
      if(!down&&a.ground)sound.play('grabClip',Math.sign(a.anchor.x-p.pos.x)*.67,.861)
      const gap=distance(a.anchor,p.pos)
      if(gap<best&&a.ground){best=gap;nearest=a}
   }
   if(key&&!d.lock){
      d.lock=true
      if(!cargo[key-1].stored)choose(cargo[key-1])
   }else if(!key&&nearest&&d.chosen!==nearest.index&&d.effort===0&&!d.lock&&accept)choose(nearest)
   const a=cargo[d.chosen],line=stock24[d.chosen]
   const distanceTo=distance(a.anchor,p.pos)
   const near=d.near=distanceTo<1.953&&p.grounded&&abs(p.foot)<.25&&a.ground&&g.sight(p.pos,eye.copy(a.anchor).setY(.363))
   const header='接济场　／　先带两包　'+d.index+' / 2'
   const box=cargo.map((b,i)=>b.stored?'已取'+stock24[i][0]:'<kbd>'+(i+1)+'</kbd> '+stock24[i][3]+' '+stock24[i][0]).join('　　 ')
   const aid=shortage24(s)===1?'西廊缺布':shortage24(s)===2?'老魏缺粮':'药棉先到可先换药'
   goal.copy(a.root.position);goal.y+=.789
   d.effort=near&&accept?d.effort+dt:0
   if(!near){
      panel(header,(a.ground?'去取 ':'跟住伞下的 ')+line[3]+'　·　'+line[0]+'　　'+Math.ceil(distanceTo)+' 米',box,d.index/2,aid+'　·　可用数字键换目标')
      return
   }
   panel(header,line[0]+'先送'+line[4],'按住 <kbd>E</kbd> 解绳装车　　'+box,d.effort/1.823)
   if(d.effort<1.823)return
   book.cargo.push(a.index);a.stored=true;a.root.visible=false
   d.index++;sound.play('grabClip',-.11,.917)
   const next=cargo.find(b=>!b.stored)
   if(d.index>=2){
     book.late=next.index
     note('小魏接了最后一包'+stock24[next.index][0]+'，改走后巷。',4.4)
     d.complete=true;return
   }
   note(line[0]+'已装车，还有一个空位。',2.6)
   choose(next);save()
 }
 function lift(dt,accept){
   const gap=distance(goal,p.pos)
   const ready=d.near=p.grounded&&abs(p.foot)<.195&&gap<1.46
   const head='土坎　·　搭把手'
   if(d.phase==='set'){
     d.effort=clamp(d.effort+dt*(ready&&p.crouch>.64&&accept?.798:-.814))
     if(!ready){ui.hidden=true;return}
     panel(head,'先让他踩上来','按住 <kbd>Ctrl</kbd> 蹲稳，再按住 <kbd>E</kbd> 托住他',d.effort)
     d.pose=.142*d.effort
     if(d.effort>=1){d.phase='up';d.effort=0;sound.play('grabClip',.013,.761)}
   }else if(d.phase==='up'){
     if(!ready||!accept){
        d.phase='set';d.effort=0;d.pose=0;note('他滑回去了，蹲下再来。',1.87)
        return
     }
     d.effort+=dt
     d.pose=.142+.021*sin(4.2*d.effort)
     panel(head,'就是现在　·　往上托','继续按住 <kbd>E</kbd>，松开蹲伏站起来',1-min(1,d.effort/3.691))
     if(p.crouch<.274){d.phase='over';d.effort=0;sound.play('use',-.083,.9)}
     else if(d.effort>3.691){d.phase='set';d.effort=0;d.pose=0}
   }else{
     d.effort+=dt
     d.pose=.141+.859*sm(d.effort,0,1.431)
     panel(head,'往旁边让半步','他上来了。',d.pose)
     if(d.effort>1.936){book.wei=true;d.complete=true}
   }
 }
 function bell(dt,accept){
   const dist=distance(goal,p.pos)
   p.frame24??={at:desk.root.position,u:0}
   p.frame24.u+=(Number((accept||d.phase==='letgo')&&dist<1.837&&p.foot<.264)-p.frame24.u)*(1-Math.exp(-dt*7.23))
   const near=d.near=p.grounded&&dist<1.837&&p.foot<.264&&(!d.room||site.locate(p.pos.x,p.pos.z,p.pos.y)===d.room)
   if(!near){ui.hidden=true;d.effort=0;desk.move(0,d.age);return}
   if(d.phase==='open'){
      panel('何师傅','把那颗铜珠子给我看看','按住 <kbd>E</kbd> 装回铃舌',d.effort)
      d.effort=clamp(d.effort+dt*(accept?.471:-.719))
      desk.move(d.effort*.697,d.age)
      if(d.effort>=1){d.phase='letgo';d.effort=0}
   }else{
      if(!accept)d.released=true
      d.effort=clamp(d.effort+dt*(d.released?.517:0))
      desk.move(.697+.303*d.effort,d.age)
      panel('易秋生','轻一点。',d.released?'把铃放下':'松开 <kbd>E</kbd>，别让它响',d.effort)
      if(d.effort>=1){book.returned=true;d.complete=true}
   }
 }
 function update(dt){
   if(!d||d.complete)return
   d.age+=dt
   d.fault=max(0,d.fault-dt)
   const key=held('Digit1')?1:held('Digit2')?2:held('Digit3')?3:0
   const accept=held('KeyE')||held('Enter')
   if(!key)d.lock=false
   if(q.kind==='beds24')beds(dt,key,accept)
   if(q.kind==='drop24')supplies(dt,key,accept)
   if(q.kind==='lift24')lift(dt,accept)
   if(q.kind==='bell24')bell(dt,accept)
 }
 function frame(draw){
   if(!d||!draw||!man)return
   let crouch=0,climb=-1,pitch=0,aim=0,reach=0
   if(q.kind==='lift24'){
      if(restore)restore.root.visible=false
      const t=d.pose
      cross24(d.mount,man.root,wall.position,t)
      crouch=clamp((1.524-d.mount.hip)*.411);climb=t;pitch=.155-.283*sin(t*PI)
   }else{
      man.root.position.copy(desk.root.position).add(place.set(.068,0,-.532))
      man.root.rotation.y=-.052+.061*sin(s.time*.719)
      const approach=clamp((3.1-distance(p.pos,man.root.position))*.49)
      crouch=.509+.084*approach
      pitch=-.31+approach*.091
      reach=approach*(.63+.331*(d.phase==='letgo'?1:d.effort))
   }
   man.pose({profile:man.profile,time:s.time,age:d.age,move:0,speed:0,climb,mount24:d.mount,disarmed:true,
      distance:man.root.position.distanceTo(p.pos),crouch,pitch,aim,death:0,reach24:reach,writer23:q.kind==='bell24'?desk.result:null})
   if(q.kind==='bell24')d.armLength=desk.result.shoulder
 }
 function marker(mark){
   if(!d||d.near||d.complete){mark();return}
   if(d.door&&(!d.room||site.locate(p.pos.x,p.pos.z,p.pos.y)!==d.room)){
     if(s.time>=d.plan||!d.guide){
        const start=place.copy(p.pos).setY(p.foot)
        const path=site.hunt.map.path(start,d.door.point)
        d.guide=path?.find(t=>t.distanceTo(start)>1.612)||null;d.plan=s.time+.369
     }
     if(d.guide){hook.copy(d.guide);hook.y+=1.11;mark(hook,d.form?s.goal[0]+'　·　'+d.form.bed+' 床':'何师傅　·　院内');return}
   }
   mark(goal,s.goal[0])
 }
 return {start,reset,update,frame,marker}
}

