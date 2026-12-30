import {beginHaul29,push29,endHaul29} from './barrow29.js'
import {stop33,sync33} from './handover33.js'
import {stop32,carryOrigin32} from './handover32.js'
import {stop31} from './handover31.js'
import {stop30,atWork30,relocate30} from './handover30.js'
import {inspection29} from './inspection29.js'
import {restore29} from './nenStory29.js'
import {consignments28} from './carriage28.js'
import {handwork28} from './mill28.js'
import {floodlamp27} from './floodlamp27.js'
import * as T from '../vendor/three.module.js'
import {custom24,relief24} from './lifeline24.js'
import {register24,family24} from './distribution24.js'
import {smallFavors27} from './counter27.js'
import {detailCompany27} from './company27.js'
import {job26} from './parts26.js'
import {answerKey25,respond25} from './replies25.js'
import {approach23} from './witness23.js'
import {action22} from './work22.js'
import {involved22} from './stations22.js'
import {ferry17} from './ferry17.js'
import {detail17} from './detail17.js'
import {makeCart16} from './cart16.js'
import {fronts16} from './chapters16.js'
const V=T.Vector3
export const frontSlot15=32
export const actions15=fronts16
export const isFront=id=>Object.hasOwn(actions15,id)
const clamp=T.MathUtils.clamp
const special=new Set(['load','deliver','air','gun','spot','fire','pump','lamp','phone','triage','sort','knock'])
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const fmt=n=>String(n).padStart(2,'0')
const titleOf=(c,i)=>fmt(i+1)+'　'+c.name
export function localFight15(s,p,foes,allies,orders,sound,go,note,spawn,kit,held,finish,release,g,distance,
  {duty,watch,save,card,damage,progress,change,narrate22}){
  const workers=detailCompany27({s,p,g,foes,allies})
  const ferry=ferry17(s,p,g,held,sound,note,damage)
  const link=relief24({s,g,p,sound,held,note,allies}),cast24=new Map()
  const checkpoint24=()=>{s.saved=stats();save(s.stage,s.saved)}
  const loadout28=consignments28({s,p,g,held,note,sound,save:checkpoint24})
  const desk29=inspection29({s,p,g,held,note,sound,finish:()=>done()})
  const handwork=handwork28({s,p,g,held,note,sound,save:checkpoint24})
  const favors=smallFavors27({s,p,company:workers,held,note,sound,save:checkpoint24})
  const work=action22({s,p,g,sound,held,note})
  const details=detail17({s,p,game:g,held,sound,damage,note,allies})
  const skill=q=>['listen','brace','lines'].includes(q.kind)
  const depot=new V(4,1,9),goal=new V(),dir=new V(),focus=new V(),end=new V()
  const lamp27=floodlamp27(g),mast=lamp27.mast
  let spec,chapter,r,q,person,unit,trail=[],lastShot=-3,cart=null,mate=null,haul=null
  const shoulder=new V(),next=new V(),last=new V()
  let supported=false,withWei25=false
  function releaseWei25(){
    if(withWei25)allies[0].root.visible=!!allies[0].live
    withWei25=false
  }
  function arrange(base,choice){
    if(choice!==2||!base.steps.some(v=>v.kind==='choice'))return base
    const a=base.steps
    return {...base,steps:[a[0],...a.slice(6,10),...a.slice(1,6),...a.slice(10)]}
  }
  function hide(){
    desk29.release();loadout28.reset();handwork.clear();favors.end();workers.hide()
    releaseWei25();ferry.reset();details.reset();work.reset();link.reset();s.disarmed24=false
    if(mate)mate.root.visible=false
    lamp27.hide();cart?.reset()
    endHaul29(haul,p,g);haul=null
    if(person)person.root.visible=false
    s.frontRun=null;p.parcel15='';s.casualty15=false;trail.length=0
    r=null;unit=null
  }
  // Cache only the recurring participants near the current chapter.
  // Retiring a crease/eye rig never releases a common gun or uniform.
  function support26(slot){
    let actor=cast24.get(slot)
    if(!actor){
      actor=g.soldier('ally',slot)
      if(cast24.size>=12)for(const [key,a] of cast24){
         if(a!==person&&a!==mate&&a.retire26?.()){
            cast24.delete(key);break
         }
      }
    }else cast24.delete(slot)
    cast24.set(slot,actor)
    return actor
  }
  function prep26(){
    const row=spec.chapters[r.chapter]
    for(const step of row.steps){
      if(step.kind!=='aid'&&step.kind!=='march')continue
      for(const slot of job26(s.stage,spec,r.chapter,step)){
        if(!slot||slot<160)continue
        const a=support26(slot)
        a.setYear16?.(spec.year,false)
        a.warm26?.()
      }
    }
  }
  function carrier(at){
    if(person)person.root.visible=false
    const origin=q.kind==='carry'?chapter.steps[r.step-1]:chapter.steps[r.step]
    const [slot,helper]=job26(s.stage,spec,r.chapter,origin)
    if(q.kind==='carry'){
       mate=support26(helper)
    }
    withWei25=s.stage==='hengyang'&&slot===145
    person=support26(slot)
    person.setYear16?.(spec.year,false)
    unit=person.root;unit.visible=true;unit.position.set(at[0],0,at[1])
    unit.rotation.y=0
  }
  function frame(draw){
    if(!r||!draw)return
    workers.frame()
    link.frame(draw)
    if(withWei25)allies[0].root.visible=false
    if(s.voyage17){ferry.render();return}
    if(!unit||!unit.visible)return
    if(mate&&q.kind==='carry'){
      mate.root.visible=true
      const a=unit.rotation.y
      shoulder.copy(unit.position);shoulder.x+=.574*Math.cos(a);shoulder.z-=.574*Math.sin(a)
      next.copy(unit.position)
      g.collide(next,shoulder.x-unit.position.x,shoulder.z-unit.position.z,0,1.6)
      supported=next.distanceTo(shoulder)<.071&&next.distanceTo(p.pos)>.565
      mate.root.position.copy(next);mate.root.rotation.y=a
      if(!supported){
        next.copy(unit.position)
        g.collide(next,-.83*Math.sin(a),-.83*Math.cos(a))
        if(dist(next,unit.position)<.54||dist(next,p.pos)<.47)mate.root.visible=false
        else mate.root.position.copy(next)
      }
      mate.pose({profile:mate.profile,time:s.time,age:s.time,distance:mate.root.position.distanceTo(p.pos),move:r.walking?1:0,speed:r.walking?1.4:0,
         disarmed:true,escort17:supported?-1:0,partner17:unit,wade17:s.place==='dujiang'?.24:0,crouch:.11,aim:0,pitch:0,death:0})
    }
    const walking=r.walking
    person.pose({profile:person.profile,time:s.time,age:s.time+.42,distance:unit.position.distanceTo(p.pos),
      crouch:r.duck,move:walking?1:0,speed:walking?1.52:0,aim:0,pitch:0,disarmed:true,injured:q.kind==='aid',lowWound:q.kind==='aid',
      escort17:q.kind==='carry'&&supported?1:0,partner17:mate?.root,wade17:s.place==='dujiang'?.24:0,
      bandaged:q.kind==='carry',bandaging:q.kind==='aid'?s.hold/3.1:0,death:0})
  }
  function remember(){
    const district=g.scene.userData.district19
    if(!district)return
    const field=district.damage.snapshot()
    s.stats.places19={...s.stats.places19,[s.place]:field}
  }
  function stats(){
    remember()
    const result={...s.stats,kit:kit.snapshot(),campaign16:{id:s.stage,chapter:r.chapter,step:r.step,parcel:r.parcel,
      x:p.pos.x,z:p.pos.z,yaw:p.yaw,hp:p.hp,seed:r.seed,choice:r.choice,
      foot:p.foot,pitch:p.pitch,edition:33,sail:ferry.save(),man:unit?.visible?[unit.position.x,unit.position.z]:null}}
    if(result.relief24)result.relief24=structuredClone(result.relief24)
    return result
  }
  function assign(resume=false){
    const linked32=!resume&&unit?.visible&&q?.kind==='aid'&&q.shelter32&&chapter.steps[r.step]?.kind==='carry'
      ?[unit.position.x,unit.position.z]:null
    releaseWei25();details.reset();work.reset();link.reset();r.detail=null
    if(mate)mate.root.visible=false
    if(!r.step||resume)prep26()
    g.scene.userData.district19?.changeSchool29?.(r.chapter,!!s.stats.ink29?.eraser29||r.chapter===8&&r.step>0)
    loadout28.stage(r);workers.bind(spec);favors.bind()
    const original=chapter.steps[r.step]
    q=r.item=original.variant24?{...original,story:family24(original,s)}:original
    q=r.item=stop30(g.scene.userData.district19,p.pos,q)
    if(original.scene29)q=r.item={...original}
    else q=r.item=stop31(g.scene.userData.district19,p.pos,q)
    q=r.item=stop32(g.scene.userData.district19,p.pos,q)
    q=r.item=stop33(g.scene.userData.district19,p.pos,q)
    sync33(g.scene.userData.district19,r.chapter,r.step)
    if(original.station29){
      const district=g.scene.userData.district19
      const receiver=district?.telegraph29
      const line=receiver&&!receiver.q.broken&&district.hunt.map.path(focus.set(p.pos.x,p.foot,p.pos.z),receiver.standing)
      const ok=line?.length&&line.at(-1).distanceTo(receiver.standing)<.284
      q=r.item=ok?{...q,label:'桥北值房 · 壁挂电话',x:receiver.standing.x,z:receiver.standing.z,receiver29:true}:
        {...q,label:'东侧接应点 · 备用机',task:'值房断线，改用备用话机接通哨所'}
    }
    if(original.variant24==='room'){
      const first=register24(s).cargo[0]
      if(first===1){
        q.patients=[11,5,6,7];q.count=q.patients.length
        q.task='加铺一张，按床号安置四个人'
      }else if(first===2)q.patients=[7,6,5]
    }
    s.hold=0;s.elapsed=0;s.next=0;s.wave=null;s.fallen=0;s.broken=false;s.muster15=false
    p.use=p.throw=p.held=p.focus=p.keyAim=false;p.wantsFire=0
    s.disarmed24=s.stage==='hengyang'&&r.chapter===11
    s.gunAway=s.place==='handover22'||s.disarmed24
    s.passive=q.kind!=='fight'
    s.casualty15=q.kind==='carry'
    cart?.reset()
    endHaul29(haul,p,g);haul=null;r.cart29=null
    goal.set(q.x,1.293,q.z)
    if(q.kind==='wheel'){
      if(s.stage==='huai')haul=beginHaul29(g,r,q)
      else{cart??=makeCart16(g.scene);cart.show(q.x,q.z,s.time,0)}
      end.set(q.end[0],1.2,q.end[1])
      r.pathLength=dist(goal,end)
    }
    lamp27.place(chapter.steps.some(t=>t.kind==='dark'),q.kind==='dark')
    for(const a of foes){
      if(!a.live&&a.death>0&&a.root.visible&&a.retire>s.time)continue
      a.live=false;a.root.visible=false;a.climber=null
    }
    Object.assign(r,{age:0,danger:0,duck:0,walked:0,walking:false,warning:false,leading:false,
      lastBurst:-2,started:false,progress:0,notice:'',fault:0,recover:0,hot:false})
    goal.set(q.x,1.293,q.z)
    s.goal=[q.label,q.task,goal];s.phase15=r.step;orders.reset()
    if(q.kind==='fight'){
      s.passive=false;s.boom=s.time+6.7;s.volley=s.time+1.35
      const bias=q.x<0?-8:q.x>0?8:0
      const lanes=[bias,0,8,-8,-16,16,-bias,8,-8,0,16,-16]
      s.wave=Array.from({length:q.count},(_,i)=>{
        const slot=lanes[i%lanes.length],lane=i>0&&Math.random()<.52?-slot:slot
        return [1.15+i*q.tempo+.22*Math.random(),lane,-11-Math.random()*9]
      })
      if(p.clip+p.reserve+p.other[0]+p.other[1]<7)note('弹药不多　·　按住 Tab 找到补给点',3)
      // One new rear delivery per action. It does not add to the rounds carried.
      if(!resume)p.packs[1]=Math.min(5,p.packs[1]+1)
    }
    if(q.kind==='march'){
      carrier([q.x,q.z]);end.set(q.end[0],1.31,q.end[1])
      r.pathLength=dist(goal,end)
    }else if(q.kind==='aid')carrier([q.x,q.z])
    else if(q.kind==='carry'){
      const origin=chapter.steps[r.step-1]
      const savedPosition=resume&&r.restoreMan?r.restoreMan:null
      carrier(linked32||carryOrigin32(g.scene.userData.district19,p.pos,origin,savedPosition))
      mate.setYear16?.(spec.year,false);mate.root.visible=true
      trail.length=0;p.parcel15='evac'
    }else{
      if(unit)unit.visible=false
      p.parcel15=''
    }
    if(q.kind==='sail'){
      ferry.start(q,resume?s.stats.campaign16?.sail:null)
      for(const a of allies)a.root.visible=false
    }else if(custom24(q))link.start(q,r,goal,checkpoint24)
    else if(involved22(q))work.start(q,r,goal)
    else if(skill(q))details.init(q,r)
    desk29.start(r,q,goal)
    if(special.has(q.kind))duty.attach16(q,r.parcel,r.seed+r.step,done)
    if(q.kind==='dark')r.hiding=true
    s.saved=stats()
    save(s.stage,s.saved)
    if(q.kind==='sail'&&resume&&s.voyage17?.distance>.05){
      const v=s.voyage17
      r.spoken22='';r.after22=0;r.until22=0
      note('接续航程　·　已接回 '+v.rescued+' 人，余 '+Math.ceil(v.length-v.distance)+' 米',3.28)
      return
    }
    approach23(s,original,chapter,q)
    r.live25=original.voice29===null?null:answerKey25(s.stage,r.chapter,original.source29??spec.chapters[r.chapter].steps.indexOf(original))
    const ordinal=original.voice29===undefined?r.step:original.voice29
    const key22=r.chapter+(ordinal?'.'+ordinal:'')
    const speech=ordinal===null?null:narrate22?.(s.stage,key22)
    r.spoken22=q.story
    r.after22=Math.max(s.time+.32,speech?.end||s.time,s.cardUntil||0)
    r.until22=r.after22+Math.max(4.62,q.story.length*.17)
    r.spokenKey22=speech?.index
    watch.brief((resume?'接续上次行动　·　':'')+q.story,6.9)
    if(r.step===0){
      const period=(spec.year===1948||spec.year===1941)&&chapter.date.startsWith('01.')?spec.year+1:spec.year
      const when=period+'　·　'+chapter.date
      const extra=speech?'':chapter.opening
      card(when+'　／　'+spec.name,titleOf(chapter,r.chapter),extra,speech?3.55:5.25)
      r.after22=Math.max(s.cardUntil,r.after22)
      watch.brief(chapter.opening+'　'+q.story,11.3)
    }
  }
  function reset(){
    spec=actions15[s.stage]
    g.scene.userData.district19?.damage.restore(s.stats.places19?.[s.place])
    const st=restore29(s.stage,s.stats.campaign16,spec)
    const saved=st?.id===s.stage&&!!spec.chapters[st.chapter]?.steps[st.step]?st:null 
    const ci=saved?.chapter||0
    chapter=arrange(spec.chapters[ci],saved?.choice)
    r=s.frontRun={step:saved?.step||0,chapter:ci,title:chapter.name,parcel:saved?.parcel||'',
       seed:saved?.seed??(Math.random()*0xfffffff>>>0),choice:saved?.choice||0,restoreMan:saved?.man||null}
    if(saved&&Number.isFinite(saved.x+saved.z+saved.yaw)){
      p.foot=Number.isFinite(saved.foot)?clamp(saved.foot,0,16):0
      p.pos.set(saved.x,1.62+p.foot,saved.z);p.yaw=saved.yaw;p.pitch=saved.pitch??-.11;p.hp=Math.max(67,Math.min(100,saved.hp||100))
      if(relocate30(g.scene.userData.district19,p.pos,p.foot,saved.edition||0)){
        p.foot=0;p.pos.y=1.62
      }
    }
    if(!saved){p.clip=5;p.reserve=10;p.grenades=2;p.other=[8,0];p.hasPistol=true}
    if(spec.year>=1948&&!s.stats.kit){p.clip=5;p.reserve=10;p.grenades=1;p.other=[7,0];p.hasPistol=true}
    assign(!!saved)
    if(s.passive)p.lower=1
  }
  function done(parcel=''){
    r.parcel=parcel
    s.hold=0;p.use=false;lamp27.hide()
    if(s.stage==='hengyang'&&r.chapter===8&&q.variant24==='receipt'){
      const book=register24(s)
      if(book.cargo[0]===1)note('新铺位　·　救护院十五床',2.84)
      if(book.cargo[0]===0){p.hp=Math.min(100,p.hp+24);note('药棉先到，随看护换过了药。',3.6)}
      if(book.cargo[0]===2)note('先来的干粮托人给老魏捎去了一份。',3.6)
    }
    s.stats.actions16=(s.stats.actions16||0)+1
    if(q.kind==='fight')s.stats.engagements=(s.stats.engagements||0)+1
    sound.play('use',.08,.74)
    if(++r.step<chapter.steps.length){assign();return}
    if(r.chapter+1>=spec.chapters.length){
      s.done=true;release();if(unit)unit.visible=false
      const choices={luodian:['送药人先过了桥，西哨替他多守了一阵。','接防的人先过了桥，送药人后来跟着小马一起赶上。'],taierzhuang:['灯先照到了救护院，伤兵走在了接防队伍前面。','西哨的人先到了，回来的时候替军医抬了担架。'],dujiang:['先上船的老船工帮我辨出了北岸的灯。','先回来的联络员把航标的位置写在了船帮上。']}
      const coda=r.choice?{...spec,end:((spec.choiceCoda||choices[s.stage])?.[r.choice-1]||'')+spec.end}:spec
      save(s.stage,null);finish(coda,s.stats)
    }else{
      remember()
      const next={...s.stats,kit:kit.snapshot(),campaign16:{id:s.stage,edition:33,chapter:r.chapter+1,step:0,seed:r.seed,parcel:'',choice:r.choice}}
      const dest=spec.chapters[r.chapter+1]
      // A relief taking place on the very same street should not put
      // the player back at the depot, including when resuming that save.
      if(dest.zone===chapter.zone&&p.grounded&&q.kind!=='sail'&&dest.steps[0].kind!=='sail'){
        // The district itself lives through the chapter break. Keep the
        // exact feet, squad, spent magazines, debris and delayed failures.
        const prior=r
        if(dest.night!==chapter.night){
          watch.dissolve()
          s.night=dest.night
          g.setNight(dest.night,dest.zone,true)
        }
        r=s.frontRun={step:0,chapter:prior.chapter+1,title:dest.name,parcel:'',seed:prior.seed,choice:prior.choice||0,
           salvo19:prior.salvo19||0,restoreMan:null}
        chapter=arrange(dest,r.choice)
        s.stats.campaign16=next.campaign16
        s.stats.kit=next.kit
        s.cardUntil=0
        s.noteUntil=0
        s.recon19=0
        s.lastShell19=null
        s.finished23=(s.finished23||0)+1
        release(false)
        assign()
        return
      }
      save(s.stage,next);s.saved=next
      r.finished=true;release();change(next)
    }
  }
  function hold(dt,what,time){
    if(!p.grounded)return ''
    const down=held('KeyE')||held('Enter')
    if(down&&!s.hold)sound.play(q.kind==='aid'?'grabClip':'use',0,.56)
    s.hold=down?s.hold+dt:0
    if(s.hold>=time){done();return ''}
    return '按住 <kbd>E</kbd> '+what+(s.hold?'　'+Math.floor(100*s.hold/time)+'%':'')
  }
  function search(dt){
    lamp27.aim(r.age)
    const inLight=lamp27.exposed(p)
    r.danger=clamp(r.danger+dt*(inLight?(p.crouch>.72?.035:.91):-.56),0,1)
    r.hot=inLight
    if(r.danger>=1){
      g.effects.tracer(mast,p.pos);damage(16,mast)
      sound.play('enemy',0,.81);r.danger=.27
    }
    return inLight?'光扫过来了　·　按住 <kbd>Ctrl</kbd> 伏低':'避开探照灯　·　靠近标记确认'
  }
  function march(dt){
    const pos=unit.position
    if(!r.started){
      if(distance(pos)<2.31&&(held('KeyE')||held('Enter'))){r.started=true;r.age=0;note('走在前面，别离他太远。',2.1)}
      else return distance(pos)<2.31?'<kbd>E</kbd> 叫他跟紧':''
    }
    const sign=Math.sign(end.z-q.z),along=(p.pos.z-pos.z)*sign,gap=distance(pos)
    const phase=(r.age+1.3)%8.36
    const exposed=r.hot=!q.civil&&phase>=5.11
    r.warning=!q.civil&&phase>3.87&&!exposed
    r.duck+=((exposed||r.warning?1:0)-r.duck)*(1-Math.exp(-dt*10))
    if(exposed&&r.age-r.lastBurst>.32){
      r.lastBurst=r.age
      const muzzle=focus.set(q.x+11.7,1.46,pos.z-12)
      g.effects.tracer(muzzle,dir.copy(pos).setY(1.465))
      sound.play('coverFire',.65,.72);orders.incoming(muzzle,dir)
      if(p.crouch<.68&&gap<4.65&&s.time-lastShot>1.2&&g.sight(muzzle,p.pos)){
        lastShot=s.time;damage(13,muzzle)
      }
    }
    r.walking=!exposed&&!r.warning&&gap<4.76&&(along>-.93||distance(end)<2.29)
    if(r.walking){
      const v=Math.min(dt*(q.civil?1.331+.097*Math.sin(r.age*1.61):1.33),r.pathLength-r.walked)
      pos.z+=v*sign;r.walked+=v
    }
    r.progress=r.walked/r.pathLength
    unit.rotation.y=sign>0?0:Math.PI
    if(r.progress>=.999&&distance(end)<2.3){done();return ''}
    if(exposed||r.warning)return '扫射　·　按住 <kbd>Ctrl</kbd> 伏低'
    if(gap>=4.76||along<-.93&&distance(end)>=2.29)return '靠近战友，在他前面带路'
    return (q.civil?'同行　·　':'沿路带队　·　')+Math.ceil(r.pathLength-r.walked)+' 米'
  }
  function carry(dt){
    const pos=unit.position
    if(!trail.length||dist(trail[trail.length-1],p.pos)>.165)trail.push(new V(p.pos.x,0,p.pos.z))
    let dest=trail[0]
    while(trail.length>1&&dist(pos,dest)<.132){trail.shift();dest=trail[0]}
    const d=dist(pos,dest)
    r.walking=d>.074&&distance(pos)>.69
    if(r.walking){
      const speed=Math.min(dt*1.91,d)
      const x=dest.x-pos.x,z=dest.z-pos.z
      const old=pos.clone()
      g.collide(pos,speed*x/d,speed*z/d)
      if(dist(old,pos)<.001&&trail.length>2)trail.shift()
      const yaw=Math.atan2(x,z)-unit.rotation.y
      unit.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-14*dt))
    }
    r.duck=.235
    if(distance(goal)<1.98&&dist(pos,goal)<3.75)return hold(dt,'交给接应人员',2)
    if(distance(pos)>3.85)return '伤员还在后面，回去接他'
    return '护住伤员　·　沿标记撤回'
  }
  function wheel(dt){
    const at=goal.z+r.walked
    const z=haul?haul.grip.z:at-1.34
    const hitX=haul?haul.grip.x:q.x
    const gap=Math.hypot(hitX-p.pos.x,z-p.pos.z)
    const phase=r.age%7.77
    r.hot=phase>5.32
    r.warning=phase>4.32&&phase<=5.32
    if(r.hot&&r.age-r.lastBurst>.27){
      const source=focus.set(q.x-9,1.65,at-15)
      g.effects.tracer(source,dir.set(hitX,1.25,z))
      sound.play('enemy',-.24,.66)
      r.lastBurst=r.age
      if(gap<2.3&&s.time-lastShot>1.2&&p.crouch<.63){
        damage(11,source);lastShot=s.time
      }
    }
    if(haul)return push29(haul,dt,{p,g,held,sound,s,r,q,done,warning:r.warning})
    const pushing=held('KeyE')&&gap<2.15&&p.grounded&&!r.hot
    r.walked+=pushing?Math.min(dt*1.09,r.pathLength-r.walked):0
    r.progress=r.walked/r.pathLength
    cart.show(q.x,goal.z+r.walked,s.time,pushing?1.09:0)
    if(r.progress>=.9999){
      done();return ''
    }
    if(r.hot||r.warning)return '扫射将至　·　松开 E，按住 <kbd>Ctrl</kbd> 蹲伏'
    if(gap>=2.15)return '靠近车把，站在推车后方'
    return '按住 <kbd>E</kbd> 推车，轻点 <kbd>W</kbd> 跟上　'+Math.ceil(r.pathLength-r.walked)+' 米'
  }
  function prompt(dt){
    if(r.finished)return ''
    workers.update(dt,unit);favors.tick(dt)
    r.age+=dt
    if(r.live25)respond25(s,p,r,q,distance,narrate22,unit)
    if(q.kind==='sail'){
      return ferry.update(dt,()=>{s.saved=stats();save(s.stage,s.saved)},done)
    }
    const action28=handwork.tick(dt,q,goal,r)||loadout28.tick(dt,r)
    if(action28)return action28
    if(r.search29)return desk29.tick(dt)
    if(custom24(q)){
      link.update(dt)
      if(r.shift24?.complete)done()
      return ''
    }
    if(involved22(q)){
      work.update(dt)
      if(r.work22?.complete)done()
      return ''
    }
    if(skill(q)){
      let near=distance(goal)<2.25&&p.grounded&&atWork30(g,p,q)
      if(near&&q.bench28){
        const district=g.scene.userData.district19
        const place=district.locate(q.x,q.z)
        const bench=place?.taskBench28
        if(bench&&!bench.q.broken)near=place===district.locate(p.pos.x,p.pos.z)&&g.sight(p.pos,bench.eye)
      }
      details.update(dt,near)
      if(r.detail.complete)done()
      return ''
    }
    if(s.duty)return duty.step(dt)
    if(q.kind==='wheel')return wheel(dt)
    if(q.kind==='choice'){
      if(held('Digit1')||held('Digit2')){
        r.choice=held('Digit1')?1:2
        if(s.stage==='hengyang')register24(s).priority=r.choice
        chapter=arrange(spec.chapters[r.chapter],r.choice)
        done();return ''
      }
      if(spec.choices)return '<kbd>1</kbd> '+spec.choices[0]+'　　<kbd>2</kbd> '+spec.choices[1]
      return s.stage==='taierzhuang'?'<kbd>1</kbd> 先救护院　　<kbd>2</kbd> 先接西哨':s.stage==='dujiang'?'<kbd>1</kbd> 先找船工　　<kbd>2</kbd> 先接联络组':'<kbd>1</kbd> 先接送药人　　<kbd>2</kbd> 先接西哨'
    }
    if(q.kind==='march')return march(dt)
    if(q.kind==='carry')return carry(dt)
    let near=distance(goal)<1.98&&atWork30(g,p,q)
    if(q.sheltered29&&near){
      const town=g.scene.userData.district19,b=town.locate(p.pos.x,p.pos.z,p.pos.y)
      near=b?.trade===q.sheltered29&&g.sight(p.pos,focus.copy(goal).setY(.917))
    }
    if(q.kind==='dark'){
      const warning=search(dt)
      if(!near||r.hot){s.hold=0;return warning}
      return hold(dt,'检查哨位',1.77)
    }
    if(q.kind==='fight'){
      while(s.next<s.wave.length&&s.elapsed>=s.wave[s.next][0]){
        const a=s.wave[s.next];spawn(a[1],a[2],a[1]);s.next++
      }
      const nearBox=distance(depot)<2.16
      if(nearBox){
        if(p.use)kit.replenish(1)
        if(p.packs[1])return '<kbd>E</kbd> 取一包弹药　余 '+p.packs[1]+' 包'
      }
      s.muster15=s.next<s.wave.length||foes.some(a=>a.live)
      if(s.muster15)return near?'守住阵位　·　还有敌兵':''
      if(!r.started){note('接近哨位，确认队伍到齐',2.1);r.started=true}
    }
    if(!near){s.hold=0;return ''} 
    return hold(dt,q.kind==='aid'?'包扎伤口':q.kind==='fight'?'确认阵位':'完成交接',q.kind==='aid'?3.28:1.86)
  }
  function display(els,marker){
    if(!r||s.done)return
    if(s.duty)duty.overlay(els,loadout28.route28(q,goal),marker) 
    else{
      els.ammo.hidden=!!s.gunAway
      const sight=!p.clip&&!p.reserve||s.map
      if(r.search29)desk29.marker(marker)
      else if(r.shift24)link.marker(marker)
      else if(r.work22)work.marker(marker)
      else if(q.kind==='sail')marker()
      else if(p.guide17)marker(p.guide17,'缺口')
      else if(q.kind==='choice')marker()
      else if(q.kind==='wheel'){
        const at=goal.z+r.walked
        if(haul)marker(haul.state.held?end:haul.grip,haul.state.held?'卸车点':'握住红布条')
          else if(Math.hypot(q.x-p.pos.x,at-1.34-p.pos.z)>2.15)marker(focus.set(q.x,.89,at-1.34),'车把')
        else marker(end,'卸车点')
      }else if(q.kind==='fight'&&sight&&p.packs[1])marker(depot,'补给')
      else if(q.kind==='march'&&r.started){
        if(distance(unit.position)>4.7)marker(focus.copy(unit.position).setY(1.47),'同伴')
        else marker(end,'接应点')
      }else if(s.muster15){
        let best=null
        for(const a of foes)if(a.live&&(!best||distance(a.pos)<distance(best.pos)))best=a
        if(best)marker(focus.copy(best.pos).setY(1.94),'威胁')
        else marker(goal,s.goal[0])
      }else if(q.kind==='carry'&&distance(unit.position)>3.85)marker(focus.copy(unit.position).setY(1.08),'伤员')
      else if(distance(goal)<1.85)marker()
      else marker(goal,s.goal[0])
      els.tips.dataset.label='front'
      const hint=r.shift24?(q.kind==='drop24'?'1 / 2 / 3 换目标　　E 解绳　　Tab 地图与任务':q.kind==='lift24'?'Ctrl 蹲伏　　E 托住　　Tab 地图与任务':q.kind==='beds24'?'1 / 2 / 3 选病房　　E 交接　　Tab 地图与任务':'E 装回铃舌　　鼠标右键 看近处'):r.work22?(q.kind==='reel'?'E 接线　　步行放线　　Tab 地图与任务':q.kind==='bell'?'Ctrl 蹲听　　1 / 2 / 3 回铃　　Tab 地图与任务':'1 / 2 / 3 核对字号　　Tab 地图与任务'):s.passive?(s.job27&&s.job27.step<3?'E 互动　　Y 街坊托付　　Tab 地图与任务':'E 互动　　Ctrl 伏低　　Tab 地图与任务'):'R 装弹　　Tab 补给　　V 出刀　　B 格挡'
      if(els.tips.textContent!==hint)els.tips.textContent=hint
    }
    els.stage.textContent=spec.name+' · '+chapter.name+'　'+fmt(r.chapter+1)+' / '+fmt(spec.chapters.length)
    els.objective.textContent=r.shift24?s.goal[1]:q.kind==='fight'&&s.muster15?'击退来敌　·　'+q.label:q.task
    document.getElementById('progress').textContent=q.kind==='fight'&&s.muster15?'　'+s.fallen+' / '+q.count:q.kind==='march'&&r.started?'　'+Math.floor(100*r.progress)+'%':'　'+(r.step+1)+' / '+chapter.steps.length
    if(q.kind==='sail')ferry.display(els,marker)
    if(spec.year!==1937)els.ammo.querySelector('p').textContent=p.sidearm?'驳壳枪':'栓动步枪'
    const board=document.getElementById('orders11')
    board.hidden=!s.map
    if(s.map)board.innerHTML='<small>'+spec.name+'　／　'+chapter.date+'</small><h3>'+chapter.name+'</h3><p>'+q.story+'</p><p>'+q.task+'</p><p>任务 '+(r.step+1)+' / '+chapter.steps.length+(s.disarmed24?'　·　救护':s.gunAway?'　·　停战交接':'　·　补给 '+p.packs[1]+' 包')+'</p>'
    if(s.map&&loadout28.progress())board.insertAdjacentHTML('beforeend','<p class="optional27">'+loadout28.progress()+'</p>')
    if(s.map&&handwork.progress())board.insertAdjacentHTML('beforeend','<p class="optional27">'+handwork.progress()+'　·　靠近织机按住 E</p>')
  }
  return {reset,prompt,display,frame,hide,workers,favors,vessel:ferry.vessel}
}
