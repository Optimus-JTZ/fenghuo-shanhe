import * as T from '../vendor/three.module.js'
import {duration,release as launchTime} from './gesture.js'
import {vaultRoot} from './motion07.js'
import {entry,cards,chapters,rest,crossing,jobs,fronts,battleGoals,extraWaves,advance,stageChoice} from './arc09.js'
import {exit09Firing} from './exit09.js'
import {resetJump,jumpControl} from './locomotion10.js'
import {portraitCall27} from './makeup27.js'
import {createApproach} from './approach10.js'
import {partner23,expression23} from './exchange23.js'
import {approach23,remember23} from './witness23.js'
import {frontsVoice22} from './ensemble24.js'
import {records18} from './passage18.js'
import {voiceBank} from './lines10.js'
import {station as aid,atStation,patient,guideThroughWard,reachable} from './ward11.js'
import {watch11,transitKeys,entries11,floorNames} from './watch11.js'
import {escort13} from './escort13.js'
import {fieldOrders} from './fieldOrders13.js'
import {arsenal,stations,capacity,period} from './kit11.js'
import {roster11,slots11,contests,rush11} from './front11.js'
import {sectionPartner19} from './hunt19.js'
import {fieldKit19} from './collection19.js'
import {heldPost20,resumePost20} from './posts20.js'
import {direction19} from './acting19.js'
import {companies18} from './cast18.js'
import {north28} from './bearing28.js'
import {chart28} from './atlas28.js'
import {actions15,frontSlot15,isFront,localFight15} from './salient15.js'
import {spacing16} from './spacing16.js'
import {duty15} from './duty15.js'
import {tours15,firstDuty,routed15,tourFor} from './duties15.js'
import {bodyContact,fallSpace} from './jointRay11.js'
const V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp,rand=Math.random
const mix=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt))
const get=id=>document.getElementById(id)
const ammo=new V(1.75,1.29,5.8), desk=new V(10,1.08,17.05)
const goals={
 supply:['领弹','到弹药箱领取子弹',ammo], post:['上哨','前往正中的射击口',new V(0,1.65,.66)],
 first:['北面阻击','掩护主力撤退'], east:['换防','转移到东侧射击口',new V(8,1.65,.66)],
 second:['东侧阻击','挡住第二次进攻'], dusk:['入夜','守住仓库'],
 breach:['夜袭','击退从西北角爬入的日军'], aid:['救护','去西南角救护处，为阿满包扎',aid],
 last:['守住西北角','掩护负伤的阿满'], write:['一封家书','到南窗的桌前取纸笔',desk]
}
export {chapters}
chapters.push('货门交接','把旗送上去','换岗下楼','撤离交接')
entry.push(...entries11)
for(const id of transitKeys)rest.add(id)
Object.assign(advance,{second:19,raiders:21})
jobs.parcel.next=20
jobs.finishPost.next=22
const waves=roster11
// Standalone street action shares the cast but never writes the story slot.
export const streetSlot=entry.length
chapters.push('街巷出击')
entry.push(['sortie',27,0,6.43,0,-.125,false,'floor1'])
goals.sortie=['街巷出击','从北门或西破口出仓，掩护两翼']
waves.sortie=[[1,0,-12],[1.6,8,-10],[1.92,-8,-13],[3.15,0,-16],[4.38,-16,-11],[4.9,16,-10],[6.6,8,-15],[7.13,-8,-10],[8.9,-16,-14],[10,0,-12],[10.5,16,-14],[11.2,-8,-12]]
if(entry.length!==firstDuty)throw Error('Unexpected campaign slot layout')
for(const t of tours15){
  chapters.push(t.title)
  entry.push(['duty15',t.day,t.x,t.z,0,-.121,t.night,t.floor===7?'roof':'room'])
}
rest.add('duty15')
if(entry.length!==frontSlot15)throw Error('Unexpected episode id')
for(const [k,q] of Object.entries(actions15)){
  chapters.push(q.name)
  entry.push([k,k==='bridge'?13:24,0,10,0,-.094,false,k])
  goals[k]=[q.name,q.title]
}
export const demoSlot=entry.length
entry.push(['collapse16',30,0,-31,Math.PI,.318,false,'floor1'])
rest.add('collapse16')
chapters.push('建筑试验场')
goals.collapse16=['建筑试验场','观察临街承重结构']
const named=['老周','阿满','一班战友']

Object.assign(goals,battleGoals)
for(const [key,job] of Object.entries(jobs))goals[key]=job.goal
const bodies={...slots11,sortie:0,bridge:0,luodian:0}
const indoorRaid=s=>s==='breach'||s==='last'
const routeStep={leave:0,assist:1,cross:2,south:3,arms:4,turn:5,deliver:5,sign:6,finale:6}
export function createCampaign(game,sound,options,callbacks){
  const {camera,effects,ground}=game
  const movement=createApproach(game),wardGuide=guideThroughWard(game)
  const p={pos:new V()}, state={p},keys=new Set(),friends=[],foes=[],dialog=[]
  const kit=arsenal(p,state,foes,game,sound,note,posSound,down,damage)
  const rush=rush11(game,p,foes)
  const separate=spacing16(game,p)
  const orders=fieldOrders(game,state,p,friends,foes)
  const elsewhere=()=>state.visiting&&!state.field
  const escort=escort13(game,state,p,foes,orders,sound,note,face)
  game.scene.userData.garrisonActors={friends,foes,orders}
  const watch=watch11({s:state,p,game,foes,friends,kit,held:k=>keys.has(k),sound,go,checkpoint,note,release,distance})
  const bomb=game.weapon.interaction.field,velocity=new V()
  game.narrative(state)
  bomb.visible=false
  game.scene.add(bomb)
  for(let i=0;i<3;i++)friends.push(actor('ally',i))
  const companies=companies18(friends,actor,game,state,p,face)
  const perform=direction19(game,state,friends,foes)
  const partner19=sectionPartner19(game,state,p,friends,foes,face)
  for(let i=0;i<24;i++)foes.push(actor('enemy',i+6))
  const els=Object.fromEntries(['guide','spot','reticle','health','clip','reserve','rounds','interact','sub','stage','objective','heading','hitmark','showtime','tips','note','blood','fade','hud','mission','ammo','compass'].map(k=>[k,get(k)]))
  const players27=portraitCall27(game,actor,foes,companies)
  const spots=foes.map(()=>els.spot.appendChild(document.createElement('i')))
  const rounds=Array.from({length:10},()=>els.rounds.appendChild(document.createElement('i')))
  const duty=duty15({game,s:state,p,watch,held:k=>keys.has(k),sound,go,checkpoint,note,damage,distance,orders,posSound})
  game.scene.userData.teamCall15=text=>{
    if(!state.line&&state.time>=(state.noteUntil||0)&&!state.visiting&&!state.broken&&!state.travel&&!state.duty)note(text,1.53)
  }
  const papers=fieldKit19(game,state,p,sound,k=>keys.has(k),note,watch)
  const map28=chart28({s:state,p,g:game,note})
  const handled19=new Set()
  const local=localFight15(state,p,foes,friends,orders,sound,go,note,spawn,kit,k=>keys.has(k),callbacks.local,release,game,distance,{duty,watch,save:callbacks.saveFront,card,damage,narrate22,change:next=>{
    state.travel={start:state.time,to:state.check,frontStats:next}
  }})
  const dangerLevel=()=>options.level==='hard'?1.42:options.level==='easy'?.58:1
  function actor(side,id){
    const model=game.soldier(side,id)
    return {...model,side,id,pos:model.root.position,live:false}
  }
  function resetActor(a,x,y,z){
    perform.reset(a);a.focus23=null
    a.hunt19=a.ramp19=null;a.hold19=a.buddy19=false;a.climbVy19=a.routeAt20=0
    a.hitSide=0;a.hitHigh=0;a.strike=null;a.drop=null;a.forward=undefined;a.landed=false;a.clatter=false
    a.pressure14=a.alert14=a.lean14=0;a.shots14=0;a.focus14=-1;a.stance14='post';a.suppressed14=-1
    a.slip16=null;a.chase13=null;a.post13=null;a.prone13=0;a.wound=null;a.stagger=0;a.speed=0;a.thrustTime=a.parried=-1;a.duelWait=0;a.retreat=false
    a.pos.set(x,y,z);a.root.visible=true;a.root.rotation.y=pi
    Object.assign(a,{live:true,crouch:0,hit:0,death:0,move:0,aim:0,fire:0,cd:1.8+rand()*1.8,pitch:0,age:0,injured:false,retire:0,taken:0})
  }
  function dropEnemies(){
    for(const a of foes){a.root.visible=false;a.live=false;a.climb13=a.ladder13=-1;a.inside13=false;a.climber=null}
  }
  const held=k=>keys.has(k)
  const crouching=()=>p.duck||held('ControlLeft')||held('ControlRight')
  const standKeys=()=>p.duck?(held('ControlLeft')||held('ControlRight')?'松开 Ctrl 并按 C':'按 C'):'松开 Ctrl'
  let pendingX=0,pendingY=0
  function release(suspend=true){
    duty.release();keys.clear();handled19.clear();p.requestKnife=false;p.requestGun=null;p.held=false;p.use=false;p.wantsFire=0;p.focus=false;p.keyAim=false;p.throw=false
    if(suspend)state.line=null
    p.jumpRequest=0;p.ctrl=false;p.inspect23=0
    if(state.frontRun?.search29?.writing){state.frontRun.search29.drag=false;state.frontRun.search29.inkX=state.frontRun.search29.inkY=0}
    pendingX=pendingY=p.swayX=p.swayY=0
  }
  function key(code,on){
    if(!on){
      keys.delete(code);handled19.delete(code)
      const study=state.frontRun?.search29
      if(study?.writing){
        if((code==='KeyE'||code==='Enter')&&!held('KeyE')&&!held('Enter'))study.lock=false
        if(study.kind==='token29'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code))study.turnLock=0
      }
      return
    }
    if(keys.has(code)||handled19.has(code)||state.travel||state.transfer)return
    if(state.front15&&map28.key(code,held('Tab'),papers.following)){handled19.add(code);return}
    if(state.front15&&code==='KeyY'&&papers.following)papers.press('KeyJ')
    if(state.front15&&code==='KeyJ')local.favors.suspend()
    if(state.front15&&papers.press(code)){handled19.add(code);return}
    if(code==='Enter'&&state.stage==='write'&&state.elapsed>2.8&&dialog.length){
      for(const line of dialog)remember23(state,line)
      sound.hush();dialog.length=0;state.line=null;state.talking=null
      note('完整对话已保留　·　Esc 回望来路',2.2)
      return
    }
    if(state.intro&&['KeyW','KeyA','KeyS','KeyD','Space','Enter','KeyE'].includes(code)){
      state.intro=false;state.cardUntil=0;p.intro=0
      if(code==='Enter')return
    }
    keys.add(code)
    if(state.frontRun?.search29?.writing&&code!=='Tab')return
    if(state.stage==='collapse16'){
      if(code==='KeyN'){reset(demoSlot);return}
      if(code==='KeyE'&&game.scene.userData.structure15.startDemo()){
        note('试验开始　·　连续失稳',2.55);state.demoStarted=state.time
      }
    }
    if(state.voyage17){if(code==='KeyC')p.duck=!p.duck;return}
    if((state.frontRun?.item?.kind==='choice'||state.frontRun?.work22||state.frontRun?.shift24||state.frontRun?.search29)&&code.startsWith('Digit'))return
    if(watch.onKey(code)||duty.key(code))return
    if((state.place==='handover22'||state.disarmed24)&&['KeyV','KeyF','KeyG','KeyR','KeyQ','Digit1','Digit2'].includes(code))return
    if(code==='KeyV'||code==='KeyF')kit.knife()
    if(code==='Digit1'||code==='Digit2')kit.switchGun(code==='Digit2')
    if(code==='KeyC')p.duck=!p.duck
    if(code==='KeyR')p.needsReload=true
    if(code==='KeyG')p.throw=true
    if(code==='KeyE'||code==='Enter')p.use=true
    if(code==='KeyT')state.call=true
    if(code==='KeyN'&&state.stage==='sortie'&&state.floor===1&&state.sortieReady)newPatrol()
    if(code==='KeyQ')p.keyAim=!p.keyAim
    if(code==='Space'&&!state.carrying&&!state.hold&&state.stage!=='dusk')p.jumpRequest=.128
  }
  function look(x,y){
    if(state.stage==='dusk'||state.intro||state.travel||!Number.isFinite(x+y))return
    const paper=state.frontRun?.search29
    if(paper?.writing){paper.inkX+=x;paper.inkY+=y;return}
    pendingX+=x;pendingY+=y
  }
  // Integrate raw counts once per frame. No acceleration, per-event clipping or inertial tail.
  function turn(dt){
    const scale=options.sense*.000021*(1-p.ads*(1-options.aimSense*.01))*(1-.475*(p.inspect23||0))
    const dx=pendingX*scale,dy=pendingY*scale
    pendingX=pendingY=0
    p.yaw-=dx;p.pitch=clamp(p.pitch-dy,-1.39,1.37)
    // Only the weapon follows a damped curve. The optical axis stops with the mouse.
    p.swayX=mix(p.swayX,clamp(dx/(dt*4),-1,1),16,dt)
    p.swayY=mix(p.swayY,clamp(dy/(dt*4),-1,1),16,dt)
  }
  function mouse(button,on){
    const paper=state.frontRun?.search29
    if(paper?.writing){if(button===0)paper.drag=on;p.held=false;return}
    if(state.place==='handover22'||state.disarmed24){
      if(button===2)p.focus=on
      return
    }
    if(duty.mouse(button,on))return
    if(state.travel||elsewhere()||state.transfer)return
    if((button===3||button===4||button===1)&&on)kit.knife()
    if(button===0){
      if(on&&!p.held&&!state.passive&&state.stage!=='supply'&&!state.intro){
        p.wantsFire=.185
        if(!p.clip&&!p.reserve&&p.reload<0)sound.play('empty',0,.6)
      }
      p.held=on
    }
    if(button===2){p.focus=on;p.keyAim=false}
  }
  function distance(v){return Math.hypot(v.x-p.pos.x,v.z-p.pos.z,state.front15&&p.foot>1.8?p.foot:0)}
  function treating(){
    return state.stage==='aid'&&reachable(game,p)&&p.toss<=0&&p.reload<0&&(held('KeyE')||held('Enter'))
  }
  // The foreground has a single speaker. A sentence which is already being
  // spoken can finish, but a pending callout cannot outlive its trigger.
  const heard=new Set()
  let lastVoice=-12,observed=-1
  function say(actor,index,delay=0,options={}){
    const clip=voiceBank[actor?'man':'zhou'][index]
    if(!clip)throw Error('缺少对白 '+actor+' / '+index)
    const {text,duration,shout,cuts}=clip
    const start=Math.max(state.time+delay,(dialog.at(-1)?.end??-1)+(options.gap??(shout?.10:.31)))
    const line={who:named[actor],actor,index,text,cuts,start,end:start+duration,shout,
      stage:state.stage,carry:options.carry,optional:!!options.optional,look19:options.look??-1}
    if(options.by!=null&&start>state.time+options.by)return
    dialog.push(line)
    lastVoice=line.end
    return line
  }
  function narrate22(id,key){
    const clip=frontsVoice22[id]?.[key]
    if(!clip)return
    if(clip.live25&&((dialog.at(-1)?.end??-2)>state.time-.167||state.talking))return
    sound.prefetch22?.(id)
    const start=clip.live25?state.time:Math.max(state.time+(key.includes('.')?.114:.413),(dialog.at(-1)?.end??-2)+.198)
    const line={...clip,actor:-1,who:records18[id][2],role22:id,index:key,start,end:start+clip.duration,stage:id}
    dialog.push(line)
    return line
  }
  function nextScene(to){
    for(let j=dialog.length-1;j>=0;j--){
      const line=dialog[j]
      if(line.end<=state.time||line.start>=state.time&&line!==state.line&&!line.carry?.includes(to))dialog.splice(j,1)
    }
  }
  function lull(){
    return !dialog.length||state.time>=dialog.at(-1).end
  }
  function combatVoice(tag,actor,id,rest=4.3){
    if(!waves[state.stage]||state.travel||state.cleared||heard.has(tag)||state.time<lastVoice+rest)return
    if(!friends[actor]?.root.visible||friends[actor].injured||!foes.some(a=>a.live))return
    if(state.elapsed>=(waves[state.stage].at(-1)[0]+.2))return
    heard.add(tag);say(actor,id,.08,{optional:true})
  }
  function location(line){
    const a=friends[line.actor]
    const v=atStation(a)?aid:aimAt(a,1.51)
    const dx=v.x-p.pos.x,dz=v.z-p.pos.z
    const r=Math.max(.3,Math.hypot(dx,dz))
    const pan=(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/r
    // The occlusion check uses the actual broken/remaining props and walls.
    const close=['write','deliver','sign','finale'].includes(state.stage)
    return {distance:r,pan,zone:close&&r<5?'letter':state.place,shout:line.shout,occluded:r>1.7&&!game.sight(p.pos,v)}
  }
  function directVoices(){
    const t=state.time
    while(dialog.length&&dialog[0].end<=t)dialog.shift()
    const line=dialog[0]?.start<=t?dialog[0]:null
    state.talking=line?.who
    if(line&&line!==state.line)remember23(state,line)
    if(line?.role22&&line!==state.line){
      const zone=line.shout||line.live25?(game.scene.userData.district19?.locate(p.pos.x,p.pos.z,p.pos.y)?'room':'exit'):'letter'
      sound.speak(line.role22,line.index,0,Math.max(0,t-line.start),{zone,shout:line.shout,distance:line.live25?.617:1,narrator:!line.shout&&!line.live25})
    }else if(line&&line.actor>=0){
      if(line!==state.line){
        const l=location(line)
        sound.speak(line.actor?'man':'zhou',line.index,l.pan,Math.max(0,t-line.start),l)
        observed=t
      }else if(t-observed>=.04){
        sound.listener?.(location(line));observed=t
      }
    }
    state.line=line
    els.sub.hidden=!line
    if(line){
      const shown=line.cuts?.findLast(a=>a[0]<=t-line.start)?.[1]||line.text
      if(els.sub.dataset.line!==line.who+shown){
        els.sub.dataset.line=line.who+shown
        els.sub.innerHTML='<strong>'+line.who+'</strong><span>'+shown+'</span>'
      }
    }
  }
  function note(text,duration=2.6){
    els.note.textContent=text;state.noteUntil=state.time+duration
  }
  function card(a,b,c,duration=4){
    els.showtime.querySelector('span').textContent=a
    els.showtime.querySelector('h2').textContent=b
    els.showtime.querySelector('p').textContent=c
    state.cardUntil=state.time+duration
  }
  const history=()=>({...state.stats,losses:[...(state.losses||[])],wounded13:[...(state.wounded13||[])],kit:kit.snapshot(),trip:watch.save(),duty15:duty.save(),ruins:game.scene.userData.destruction.save(),panes:game.scene.userData.windowGlass.save(),stores:game.scene.userData.interiorDamage?.save()})
  function checkpoint(n){
    state.check=n
    if(n===streetSlot||n>=frontSlot15)return
    state.saved=history()
    state.saved.post20=heldPost20(state,p)
    if(state.stage==='rally')state.saved.returning=true
    else delete state.saved.returning
    callbacks.save(n,state.saved)
  }
  function go(to,wait=0){
    if(state.travel)return
    const extra=tourFor(state.stage,to)
    if(extra>=0)to=firstDuty+extra
    if(typeof to==='string'&&to!=='end'&&!wait){stage(to);return}
    state.travel={to,start:Math.max(state.time+wait,dialog.at(-1)?.end||0)}
    state.actionProgress=1
    release(false)
  }
  function stage(stage,restored=false){
    nextScene(stage)
    state.actionProgress=0;state.inkProgress23=0;state.pencilAt23=-5;state.pen23ready=false
    state.route=routeStep[stage]??0
    state.passive=rest.has(stage);state.gunAway=state.route>=5
    if(state.passive){p.held=false;p.focus=p.keyAim=false;p.wantsFire=0;p.needsReload=false}
    if(state.gunAway){p.clip=p.reserve=p.grenades=0}
    if(waves[stage]&&state.stage!==stage&&!restored){
      state.stats.engagements=(state.stats.engagements||0)+1
    }
    orders.reset();escort.reset(stage);state.lastWarning=0;state.returnLine=false;state.sortieReady=false;state.shell=0;state.shellShake=0
    state.wave=movement.prepare(stage,waves[stage])
    if(waves[stage]){p.lower=0;state.volley=0;state.spotted=0;state.call=false;state.fallen=0;state.tagged=0;state.holdLine=0;state.fired=0;state.lastEngaged=-99;state.broken=false;state.supportAt=0;state.evacuated=0;state.signalHeld=0}
    state.cleared=0
    state.stage=stage;state.elapsed=0;state.next=0;state.hold=0;state.spoken=false
    state.goal=goals[stage]
    watch.start(restored?state.stats.trip:null)
    if(!restored&&heldPost20(state,p))checkpoint(state.check)
    if(stage==='sortie'){
      state.patrol=0;state.sortieReady=false
      p.reserve=10;p.grenades=2;p.other=[10,0]
      note('可从北门或西侧破口出街　·　Esc 可返回主菜单',4.36)
    }
    if(stage==='dispatch')say(1,3,.54)
    if(stage==='climb')note('从东西两侧楼梯上楼　·　Tab 查看手记')
    if(stage==='supply'){
      card('1937 年 10 月 27 日　午后','上海 · 四行仓库','第 88 师 524 团 1 营　　步枪兵　沈砚',4.3)
      say(0,0,.45);say(0,1,4.24)
    }else if(stage==='post'){
      say(1,0,.16,{by:.64})
    }else if(stage==='first'){
      state.boom=state.time+5.5
      checkpoint(1)
    }else if(stage==='east'){
      checkpoint(2)
      say(0,3)
      note('已到达检查点　·　东侧换防')
    }else if(stage==='second'){
      state.boom=state.time+4.6
      say(1,2,.85)
    }else if(stage==='dusk'){
      dropEnemies();release(false)
      say(1,3,.49)
      card('1937 年 10 月 28 日　凌晨','西北角','夜里，窗沿上传来铁器磕碰的声音。',7.3)
      els.showtime.hidden=true
    }else if(stage==='breach'){
      checkpoint(3);say(0,5,.61)
    }else if(stage==='aid'){
      say(0,6);note('沿过道绕到红十字标记后面',3.3)
    }else if(stage==='rally'){
      if(!restored)say(1,5,.13,{carry:['last']})
      checkpoint(4)
    }else if(stage==='last'){
      checkpoint(4)
      if(restored)note('阿满已包扎　·　守住西北角')
    }else if(stage==='write'){
      checkpoint(5)
      // Both men remember the blank space on the warehouse docket.
      say(0,62,.21,{look:1})
      say(1,62,0,{gap:.19,look:0})
      say(1,63,0,{gap:.71,look:0})
      say(0,63,0,{gap:.27,look:1})
      say(0,64,0,{gap:.18,look:1})
      say(1,64,0,{gap:.119,look:0})
      say(0,65,0,{gap:.378,look:1})
      say(1,65,0,{gap:.21,look:0})
      say(0,7,0,{gap:.33,look:1})
      say(1,6,0,{gap:.44})
      say(1,7,0,{gap:.26})
    }
    const z=(i,d=0,opts)=>say(0,i,d,opts),m=(i,d=0,opts)=>say(1,i,d,opts)
    switch(stage){
      case 'arrive':
        z(27,.32);m(8,0,{gap:.156,carry:['seal']})
        z(60,0,{look:1,gap:.18,carry:['seal']})
        m(60,0,{look:0,gap:.13,carry:['seal']})
        z(61,0,{look:1,gap:.198,carry:['seal']})
        m(61,0,{gap:.28,carry:['seal']})
        break
      case 'seal':
        // A compliment follows the pencil, not the placing of a sandbag.
        if(distance(desk)<2.3&&!dialog.some(a=>a.index===61))m(9,.13,{gap:.25})
        state.aisle=[[4.61,13.79],[2.55,12.33],[2.39,10.48],[-.89,7.64],[-1.46,1.19]].map(([x,z])=>new V(x,0,z))
        break
      case 'warn': m(10,.23);break
      case 'relay': z(12,.075);break
      case 'westpost': z(13,.1);break
      case 'west': state.boom=state.time+4.5;break
      case 'medicine': z(14,.51);break
      case 'parcel':
        m(state.choice===2?21:20,.28,{carry:['stairs']})
        break
      case 'stairs':
        if(!heard.has('parcel'))z(15,.05)
        m(13,.2,{gap:.37});break
      case 'viewFlag': z(17,1.87,{carry:['roofpost']});break
      case 'roofpost': z(18,.5);break
      case 'roofeast': z(19,.1);break
      case 'daybreak': m(14,.33);break
      case 'fire': z(20,.06);break
      case 'siege': z(31,.23);break
      case 'orders': sound.play('telephone',.3,.96);break
      case 'rearguard':
        z(29,.3)
        if(p.clip+p.reserve+p.other[0]+p.other[1]<14&&p.packs[3])note('最后一班岗　·　出发前可从两侧楼梯去三楼领弹',7)
        break
      case 'collect': m(15,.23);z(23,0,{gap:.2,carry:['finishPost']});break
      case 'leave': z(24,.22);break
      case 'assist': m(58,.19,{carry:['cross']});break
      case 'cross': state.signal=false;state.fireCd=0;state.lullCalls=0;break
      case 'arms': z(25,.17);break
      case 'turn': m(17,.47);z(39,0,{gap:.65,carry:['deliver']});break
      case 'sign':
        z(66,.13,{gap:.199})
        z(67,0,{gap:.23,look:1})
        m(66,0,{gap:.29,look:0})
        m(19,0,{gap:.32,carry:['finale']})
        break
      case 'finale':
        m(67,.24,{gap:.16,look:0})
        z(68,0,{gap:.433,look:1})
        m(68,0,{gap:.356,look:0})
        z(26,0,{gap:.846})
        break
    }
  }
  function chooseLetter(choice){
    if(state.stage!=='write'||!state.done)return
    const stats=history();stats.letter=choice===2?2:1
    reset(9,stats,true)
    note(stageChoice[choice-1],2.94)
  }
  function reset(check=0,stats={shots:0,hits:0,downs:0,seconds:0},link=false){
    const previous=link?{pos:p.pos.clone(),place:state.place,yaw:p.yaw,pitch:p.pitch,night:state.night,hp:p.hp}:null
    if(link)watch.dissolve()
    map28.clear();local.hide();state.demoStarted=0;duty.reset();els.ammo.hidden=false;release();dialog.length=0;dropEnemies();sound.hush();heard.clear();observed=lastVoice=-12;state.talking=null
    state.lastShell19=null;state.lastCommand19=-10;p.wrap19=0
    state.intro=!check;p.intro=check?0:1;state.cleared=0
    bomb.visible=false;p.grenades=check?2:0;p.toss=0;p.strafe=0;p.firstAid=0;state.attackAngle=0
    const returning=check===4&&stats.returning===true
    const post=link?entry[check]:resumePost20(check,stats,entry[check])
    const [start,day,x,z,yaw,pitch,dark=false,basePlace='room']=returning?['rally',28,-12.74,14.96,-1.512,-.11,true]:post
    const scene16=actions15[start]?.chapters[stats.campaign16?.chapter||0]||actions15[start]?.chapters[0]
    const place=scene16?.zone||basePlace,night=scene16?.night??dark
    const priorMap=state.front15
    state.front15=isFront(start)
    state.casualty15=false;state.muster15=false
    const height=state.front15||place==='floor1'?0:place==='roof'?-24.5:ground
    Object.assign(state,{losses:[...(stats.losses||[])],wounded13:[...(stats.wounded13||[])],day,place,height,choice:stats.letter||1,travel:null,flag:check===11?1:0,route:0,signal:false,actionProgress:0,fireCd:0,cueEnd:0})
    Object.assign(state,{time:0,stats:{...stats},check,night,cardUntil:0,noteUntil:0,hitUntil:0,done:false,boom:5.5,beat:0,flash:0,saved:{...stats}})

    Object.assign(p,{yaw,pitch,hp:100,clip:check?5:0,reserve:check?25:0,shot:99,reload:-1,walk:0,move:0,run:0,ads:0,crouch:0,duck:false,shake:0,swayX:0,swayY:0,needsReload:false,lower:check?0:1,sinceHit:100,step:0,detail:0})
    p.pos.set(x,1.61,z)
    const continuous=previous&&previous.place===place&&!state.front15
    if(continuous){
      p.pos.copy(previous.pos);p.pos.y=1.62
      p.yaw=previous.yaw;p.pitch=previous.pitch
      if(previous.night===night)p.hp=previous.hp
      state.intro=false;p.intro=0
    }
    state.link=link
    watch.base(state.front15||place==='floor1'?1:place==='roof'?7:place==='exit'?0:2)
    resetJump(p);kit.reset(check,stats.kit);state.difficulty=options.level;movement.reset();p.recoilAxis=0
    game.setNight(night,place,!!continuous)
    if(priorMap||state.front15)movement.district()
    effects.reset();p.suppression=0
    if(!continuous){
      game.scene.userData.destruction.restore(stats.ruins)
      game.scene.userData.interiorDamage?.restore(stats.stores)
      game.scene.userData.windowGlass.restore(stats.panes)
    }
    game.weapon.setYear17?.(actions15[start]?.year||1937)
    companies.assign(start)
    if(state.front15)players27.sync(start,actions15[start],scene16)
    const pos=companies.stations(start,stats.campaign16?.chapter||0,scene16?.steps[stats.campaign16?.step||0])||allyPositions(check)
    for(let i=0;i<3;i++){
      const [ax,az,angle=0]=pos[i]
      friends[i].setYear16?.(actions15[start]?.year||1937,!actions15[start])
      resetActor(friends[i],ax,0,az);friends[i].root.rotation.y=angle
    }
    if((check>=3&&check<=5)||check>=7&&check!==19&&check!==streetSlot&&place!=='roof'&&day>=28){
      friends[1].injured=true;friends[1].crouch=1
    }
    if(place==='roof')friends[1].root.visible=false
    if(check===demoSlot)for(const friend of friends)friend.live=friend.root.visible=false
    if(check===29)state.flag=1
    if(check===6)p.clip=p.reserve=p.grenades=0
    if(rest.has(start)){p.lower=1;p.toss=0}
    if(check===16||check===17){p.clip=0;p.reserve=0;p.grenades=0}
    stage(start,true)
    if(!state.front15)approach23(state)
    if(state.front15){
      local.reset();state.recon19=0;papers.reset()
    }
    else if(routed15(check))duty.start(check,stats.duty15)
    else if((check===0||check>=6)&&!state.trip)checkpoint(check)
    if(cards[check]&&post===entry[check]){
      const [hour,heading,description]=cards[check]
      card('1937 年 10 月 '+day+' 日　'+hour,heading,description,4.66)
    }
    if(link&&check===0)watch.brief('夜夜听着对岸的钟。到天亮，街口最后一队自己人还没撤完。')
    if(link&&check===3)watch.brief('领枪时手还在抖。阿满已经被扶到西南角，老周那边响了一枪。')
    if(check===3)card('1937 年 10 月 28 日　凌晨','西北角','四行仓库 · 二楼',2.5)
    game.view(p,0)
  }
  function allyPositions(check){
    if(check>=frontSlot15)return [[-3,7,3.14],[3,7,3.14],[-7,5,3.14]]
    if(check===24||check===25)return [[-1.54,1.02],[9.52,.91],[-9.42,1.05]]
    if(check===29)return [[-1.54,1.13],[0,9],[9.58,1.06]]
    if(check===streetSlot)return [[-1.01,2.31,3.1],[1.15,3.38,3.12],[-15.74,2.36,3.07]]
    if(check===21)return [[-1.54,1.13],[0,9],[9.58,1.06]]
    if(check===6)return [[8.33,15.19,-1.58],[11.72,16.45,-1.63],[-1.53,1.1]]
    if(check===0)return [[-1.34,6.47,.4],[9.52,.91],[-9.42,1.05]]
    if(check===1||check===2)return [[-1.54,1.02],[9.52,.91],[-9.42,1.05]]
    if(check===3||check===4)return [[-4.63,3.79,-1.8],patient(),[1.5,1.05]]
    if(check===10)return [[3.15,49.18,-1.4],[0,9],[-2.2,1.45]]
    if(check===11)return [[-1.54,1.13],[0,9],[9.58,1.06]]
    if(check===16||check===17)return [[-4.3,-13.24,-1.6],[-1.6,-10.75,-2.22],[-5.6,-11.27,-1.6]]
    if(check===18)return [[34.72,10.24,-.26],[34.648,11.748,1.427],[17.84,7.66,.17]]
    if(check===5)return [[8.06,17.65,1.38],[11.36,15.9,-1.2],[-9.42,1.05]]
    if(check===7)return [[1.42,52.33,2.36],[-1.29,52.26,3.06],[9.51,1.06]]
    if(check===19)return [[-1.54,1.02],[9.52,.91],[-9.42,1.05]]
    if(check===8)return [[2.34,9.32,-.08],patient(),[-9.42,1.05]]
    if(check===12)return [[-14.39,1.04,3.15],patient(),[9.54,1.06]]
    if(check===14)return [[12.97,4.01,2.94],[9.57,15.62,1.44],[-9.41,.93]]
    if(check===15)return [[8.7,14.57,.89],patient(),[-9.41,.93]]
    if(check===9)return [[17.92,11.26,-.14],[10.78,15.48,-1.41],[-9.42,1.05]]
    return [[-1.54,1.02],patient(),[9.51,1.06]]
  }
  function posSound(name,pos,gain=1){
    const dx=pos.x-p.pos.x,dz=pos.z-p.pos.z,d=Math.hypot(dx,dz)
    const pan=(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/Math.max(.5,d)
    sound.play(name,pan*.84,gain/(1+d*.036))
  }
  game.scene.userData.collapseSound=pos=>posSound('collapse',pos,1.6)
  game.scene.userData.splinters=pos=>posSound('splinters',pos,1.3)
  game.scene.userData.onGlass19=point=>posSound('glass19',point,.95)
  game.scene.userData.onDebris19=(point,power,wood)=>posSound(wood?'timber':'splinters',point,power*.78)
  const airAim=new V(),nearestAir=new V()
  game.scene.userData.flyBy=side=>{
    const pan=side*Math.cos(p.yaw)
    sound.play('flyBy',pan,state.floor===7||p.pos.z<.3?1.3:.9)
  }
  game.scene.userData.garrisonFlash=(id,where,to,role)=>{
    if(!where||!Number.isFinite(where.x))return
    posSound(role==='gunner'||role==='mounted'?'coverFire':'ally',where,.65)
  }
  game.scene.userData.strafeHit=(from,to,i)=>{
    const dir=airAim.copy(to).sub(from).normalize(),limit=to.distanceTo(from)
    const contact={kind:'masonry'}
    const blocked=game.wallDistance(from,dir,limit,contact)
    const hit=from.clone().addScaledVector(dir,blocked)
    if(i%6===0)posSound('diveFire',hit,1.67)
    if(i%2===1)posSound('impact',hit,.78)
    const along=clamp(nearestAir.copy(p.pos).sub(from).dot(dir),0,blocked)
    const near=nearestAir.copy(from).addScaledVector(dir,along).distanceTo(p.pos)
    if(near<2.3){p.suppression=.76;posSound('whiz',nearestAir,.87)}
    if(near<.51&&state.floor===1&&p.pos.z<0&&state.time>=state.volley){
      damage(15*dangerLevel(),from);state.volley=state.time+.31
    }
    effects.impact(hit,.69,contact.kind)
    if(blocked<limit-.01)materialHit(hit,dir)
    if(i%3===1)orders.shock(hit,3.7)
    return hit
  }
  function materialHit(pos,dir,box=null){
    const env=game.scene.userData
    if(state.front15)return env.district19?.damage.shot(pos,dir,box)
    if(box?.part19&&env.arcades20){
      const p=pos.clone()
      p.y-=env.arcades20.root.parent.position.y
      return env.arcades20.damage.shot(p,dir,box)
    }
    env.structure15?.shot(pos,dir)
    if(state.floor===1){
      if(pos.z<=.75&&pos.y>3.74&&env.interiorDamage.shot(pos.clone().setY(pos.y-4.15),dir)){
        env.traceGeometry.version++;env.splinters(pos)
      }else if(pos.z<0&&env.destruction.shot(pos.clone().setY(pos.y-3.75),dir)){
        env.traceGeometry.version++;env.collapseSound(pos)
      }
      return
    }
    if(state.place==='roof'&&pos.z<0){
      env.destruction.shot(pos.clone().setY(pos.y+20.75),dir)
      return
    }
    if(state.place!=='room')return
    if(env.interiorDamage?.shot(pos,dir)){
      env.traceGeometry.version++;env.splinters(pos)
    }else env.woundSurface(pos,dir)
    if(env.destruction.shot(pos,dir)){
      env.traceGeometry.version++;env.collapseSound(pos)
    }
  }
  function reload(){
    if(p.toss>0||treating()||p.reload>=0||kit.inactive()||p.clip>=capacity(p)||p.reserve<=0||p.shot<period(p))return
    p.needsReload=false;p.reload=0;sound.play('grabClip',.29,.76)
    if(distance(friends[0].pos)<10)combatVoice('reload',0,35,5.2)
  }
  function damage(value,origin){
    state.attackAngle=Math.atan2(origin.x-p.pos.x,p.pos.z-origin.z)
    p.hp=Math.max(0,p.hp-value);p.sinceHit=0;p.shake=.031;sound.play('hit')
    if(p.hp>0&&!crouching())combatVoice('duck',0,34,2.3)
    if(!p.hp){state.done=true;callbacks.dead()}
  }
  const aimAt=(a,height=1.16)=>a.pos.clone().add(new V(0,(height-.48*a.crouch)*a.profile.height,0))
  function down(a,own){
    a.live=false;a.death=.001;a.retire=state.time+(indoorRaid(state.stage)?18:7)
    a.forward=fallSpace(game,a)
    // An actor hit on a window sill continues to fall after control has
    // passed to the death animation. Retain no hovering mid-vault bodies.
    a.drop=null
    if(a.side==='enemy'&&(indoorRaid(state.stage)&&a.age<1.16||a.ladder13>=0||a.climb13>=0)){
      const inside=a.pos.z>-.102
      a.drop={z:a.pos.z,y:a.pos.y,ground:inside?0:ground,land:inside?1.39:-1.31,t:0,inside}
    }
    state.fallen++
    if(a.carrier)state.tagged++
    if(own){state.lastEngaged=state.elapsed;state.stats.downs++;state.fired++;escort.cover(a,1)}
  }
  // Glass remains visible, casts a highlight and can be broken. A bullet
  // can pass through it, but cannot shatter panes behind a nearer actor.
  const paneAt=new V()
  function throughPane(from,dir,max,contact){
    let limit=game.wallDistance(from,dir,max,contact)
    for(let i=0;i<6&&contact.surface?.part19?.kind==='pane'&&limit<max;i++){
      paneAt.copy(from).addScaledVector(dir,limit)
      materialHit(paneAt,dir,contact.surface)
      contact.surface=null;contact.kind='masonry'
      limit=game.wallDistance(from,dir,max,contact)
    }
    return limit
  }
  function fire(){
    if(elsewhere()||state.passive||p.wrap19>0||kit.inactive()||p.shot<period(p)||p.reload>=0||p.clip<1||p.lower>.5||p.run>.55||p.toss>0||treating())return
    p.shot=0;p.clip--;p.wantsFire=0;p.shake=.005;state.stats.shots++
    p.recoilAxis=(rand()-.5)*.137+.092
    sound.play(p.sidearm?'pistol':'shot',0,p.crouch>.72?.96:1)
    const from=p.pos.clone(), dir=camera.getWorldDirection(new V())
    const contact={kind:'masonry'}
    const tip=from.clone().addScaledVector(dir,.64)
    effects.shoot(game.weapon.muzzle.getWorldPosition(new V()),tip)
    game.scene.userData.traceGeometry.flash(tip,3.6)
    game.scene.userData.indirect.pulse(tip,.69)
    const deviation=(p.sidearm?.0085+.014*p.move:.0029+.011*p.move)*(1-.91*p.ads)*(1-.27*p.crouch)+.031*p.airborne+.015*p.land
    dir.x+=(rand()-.5)*deviation;dir.y+=(rand()-.5)*deviation;dir.normalize()
    const firstSurface=game.wallDistance(from,dir,95,contact)
    const glass20=contact.surface?.part19?.kind==='pane'
    let limit=glass20?95:firstSurface,target=null,zone=null,central=false
    // Use the animated skeleton from the last visible frame. A moving
    // shoulder, helmet or shin can cross the reticle before the pelvis.
    for(const a of foes){
      if(!a.live)continue
      const hit=bodyContact(a,from,dir,limit)
      if(hit){limit=hit.distance;target=a;zone=hit.zone;central=hit.central}
    }
    if(glass20){
      const impact=throughPane(from,dir,limit,contact)
      if(impact<limit){target=null;limit=impact}
    }
    const to=from.clone().addScaledVector(dir,limit)
    if(state.place==='room'&&game.scene.userData.windowGlass?.trace(from,dir,limit))sound.play('impact',0,.63)
    effects.tracer(from.clone().add(new V(.1,-.09,0)),to,true)
    perform.alarm(to,from,'ally')
    if(target){
      const headshot=zone==='head'
      target.hit=1;state.hitUntil=state.time+.235;state.stats.hits++
      els.hitmark.style.color=headshot?'#ffd384':'#fff'
      posSound(headshot?'helm':'strike',to,headshot?1.54:1.41)
      effects.strike(to,dir,headshot)
      const dx=to.x-target.pos.x,dz=to.z-target.pos.z
      target.hitSide=clamp((dx*Math.cos(target.root.rotation.y)-dz*Math.sin(target.root.rotation.y))*4.35,-1,1)
      target.hitHigh=clamp((to.y-target.pos.y)/target.profile.height-.72,-.6,1)
      target.strike={dx:dir.x,dz:dir.z,high:zone,blast:false}
      const exposed=target.ladder13<0&&target.climb13<0&&(!indoorRaid(state.stage)||target.age>=1.16)
      // A hit confined to a limb interrupts the shot and breaks the stride.
      // Do not add an extra hit when a raised forearm overlaps the chest.
      if(!central&&!target.wound&&exposed&&(zone==='leg'||zone==='shoulder')){
        escort.cover(target,.68);target.thrustTime=-1;target.wound=zone;target.stagger=zone==='leg'?1.37:.94
        target.cd=Math.max(target.cd,target.stagger+1.03)
        target.fire=0;target.aim=0
        target.approach.walk*=zone==='leg'?.62:.88
        target.approach.run*=zone==='leg'?.46:.76
      }else down(target,true)
    }else{
      escort.graze(from,dir,limit)
      if(limit>=90)return
      materialHit(to,dir,contact.surface)
      const steel=['drum','bucket','shutter'].includes(contact.kind)
      const timber=['timber','window','board','wagon'].includes(contact.kind)
      effects.impact(to,steel?1.17:.97,contact.kind)
      posSound(steel?'steelHit':timber?'timber':'impact',to,.97)
    }
  }
  function grenade(dt){
    if(!elsewhere()&&!state.passive&&p.throw&&p.reload<0&&!bomb.visible&&p.toss<=0&&p.shot>=period(p)&&state.stage!=='supply'&&!state.hold){
      if(!p.grenades)note('手榴弹已用完')
      else if(crouching()&&!state.night)note(standKeys()+' 站起，越过沙袋投掷')
      else{
        p.grenades--;p.toss=duration;sound.play('use')
      }
    }
    const prev=p.toss
    p.throw=false;p.toss=Math.max(0,p.toss-dt)
    if(prev>duration-launchTime&&p.toss<=duration-launchTime){
      bomb.position.copy(p.pos);bomb.visible=true;bomb.userData.age=0
      bomb.rotation.set(-1.12,p.yaw,.89,'YXZ')
      velocity.set(-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch))
      velocity.multiplyScalar(state.night?10:19)
      velocity.y+=state.night?2.23:6.28
    }
    if(!bomb.visible)return
    const age=bomb.userData.age+=dt
    const dir=velocity.clone().normalize(),dist=velocity.length()*dt
    const contact=game.wallDistance(bomb.position,dir,dist+.001)
    bomb.rotation.z+=dt*13;bomb.rotation.x+=dt*9
    bomb.position.addScaledVector(dir,Math.min(contact,dist))
    velocity.y-=dt*11.9
    if(contact<=dist||age>=1.97){
      const pos=bomb.position.clone().addScaledVector(dir,-.07)
      bomb.visible=false
      effects.burst(pos,1.38);posSound('boom',pos,2.52)
      p.shake=.044
      let success=false
      for(const a of foes){
        if(a.live&&a.pos.distanceTo(pos)<5.4&&game.sight(pos,aimAt(a))){
          a.strike={dx:a.pos.x-pos.x,dz:a.pos.z-pos.z,high:'torso',blast:true}
          a.hit=1;down(a,true);success=true
        }
      }
      if(success){els.hitmark.style.color='#ffe3a5';state.hitUntil=state.time+.32}
      if(pos.distanceTo(p.pos)<3.1)damage(26,pos)
    }
  }
  function updatePlayer(dt){
    const sx=Number(held('KeyD'))-Number(held('KeyA')),sz=Number(held('KeyW'))-Number(held('KeyS'))
    turn(dt)
    const k=dt*1.72*(1-p.ads*(1-options.aimSense*.01))
    p.yaw+=k*(Number(held('ArrowLeft'))-Number(held('ArrowRight')))
    p.pitch=clamp(p.pitch+k*(Number(held('ArrowUp'))-Number(held('ArrowDown'))),-1.39,1.37)
    p.shake*=Math.exp(-dt*8);p.sinceHit+=dt
    if(state.voyage17){local.vessel(dt);return}
    const was=p.shot;p.shot+=dt
    kit.step(dt,held('AltLeft')||held('AltRight')||held('KeyB'))
    if(!p.sidearm&&was<1.18){
      const at=(when,what,level=1,pan=.23)=>{
        if(was<when&&p.shot>=when)sound.play(what,pan,level)
      }
      at(.264,'liftBolt',.92);at(.39,'drawBolt',1.06)
      at(.505,'pluck',.8);at(1.07,'case',.79,.72)
      if(p.clip>0){at(.661,'runBolt',.93);at(.913,'lockBolt',1.05)}
    }
    grenade(dt)
    const busy=treating()
    const inspect=!p.haul29&&!p.rim29&&state.passive&&!state.duty&&!state.trip&&!state.visiting&&!state.hold&&!busy&&!p.wrap19&&
      !p.parcel15&&!p.station15&&!p.intro&&p.focus&&!held('ShiftLeft')&&!held('ShiftRight')
    p.inspect23=mix(p.inspect23||0,inspect?1:0,12,dt)
    if(!inspect&&p.inspect23<.0003)p.inspect23=0
    if(busy){p.needsReload=false;p.wantsFire=0}
    const aiming=!p.wrap19&&!kit.inactive()&&!elsewhere()&&!state.passive&&(p.focus||p.keyAim)&&!busy&&p.reload<0&&p.toss<=0&&state.stage!=='supply'
    const ducked=crouching()&&!state.carrying
    const moving=!!(sx||sz),sprint=!!(moving&&(held('ShiftLeft')||held('ShiftRight'))&&!ducked&&!aiming&&p.reload<0&&!p.held&&p.wantsFire<=0&&p.shot>.47)
    p.ads=mix(p.ads,p.station15?state.duty.zoom:Number(aiming),15,dt);p.crouch=mix(p.crouch,Number(ducked||busy),14,dt)
    p.run=mix(p.run,Number(sprint),13,dt);p.move=mix(p.move,Number(moving),11,dt)
    p.strafe=sx/Math.max(1,Math.hypot(sx,sz))
    p.firstAid=busy?state.hold/1.55:p.wrap19||0
    p.lower=mix(p.lower,Number(elsewhere()||state.passive||state.stage==='supply'||state.hold>0||p.toss>.28||state.stage==='aid'&&distance(aid)<1.95||state.stage==='write'&&distance(desk)<2.1),10,dt)
    const speed=state.casualty15?1.64:p.parcel15?(p.parcel15==='letters'?3.32:p.parcel15==='water'?2.06:2.37)*(1-.3*p.crouch):state.carrying?2.08:(3.76+2.22*p.run)*(1-.48*p.ads)*(1-.42*p.crouch)*(1-.46*p.guard)
    const a=speed*dt/Math.max(1,Math.hypot(sx,sz)),cs=Math.cos(p.yaw),sn=Math.sin(p.yaw)
    const stationary=p.haul29||p.post17||p.station15||!!(state.hold>0&&(state.duty||jobs[state.stage]))||busy
    const oldX=p.pos.x,oldZ=p.pos.z
    const altitude=jumpControl(p,dt,game,stationary?0:a*(cs*sx-sn*sz),stationary?0:a*(-sn*sx-cs*sz),stationary||!!state.hold,sound,state,watch.shift)
    if(state.carrying&&!p.onStairs){
      p.pos.x=clamp(p.pos.x,14.32,23.28)
      p.pos.z=clamp(p.pos.z,26.36,27.59)
    }
    if(!state.visiting&&state.floor===2&&atStation(friends[1])&&distance(aid)<.72&&distance(aid)>0){
      const factor=.72/distance(aid)-1
      game.collide(p.pos,(p.pos.x-aid.x)*factor,(p.pos.z-aid.z)*factor,p.foot)
    }
    if(state.place==='exit'){
      if(state.route<2)p.pos.x=Math.min(-.67,p.pos.x)
      if(state.route<3)p.pos.z=Math.min(-9,p.pos.z)
      if(state.route<5)p.pos.z=Math.min(4.05,p.pos.z)
      if(state.stage==='turn')p.pos.x=Math.min(18.47,p.pos.x)
    }
    const travel=Math.hypot(p.pos.x-oldX,p.pos.z-oldZ)
    p.walk+=dt*(8+4*p.run)*p.move*(1-p.airborne)
    p.pos.y=altitude+1.623-.626*p.crouch+(.033*p.move*Math.sin(p.walk*2)+.007*Math.sin(state.time*2.1))*(1-.8*p.ads)*(1-p.airborne)
    if(moving&&p.grounded&&travel>.0001){
      p.step-=dt
      if(p.step<=0){p.step=1.55/speed;sound.play('step',0,ducked?.34:.77)}
    }
    if(p.reload>=0){
      const before=p.reload;p.reload+=dt
      const sync=(when,what,gain=.88,pan=.24)=>{
        if(before<when&&p.reload>=when)sound.play(what,pan,gain)
      }
      if(p.sidearm){sync(.34,'drawBolt');sync(.91,'grabClip');sync(1.31,'thumb');sync(1.61,'lockBolt')}
      else{
      if(p.clip){sync(.285,'liftBolt');sync(.461,'drawBolt')}
      sync(1.25,'stripper',.95)
      const available=Math.min(5-p.clip,p.reserve)
      for(let j=0;j<available;j++)sync(1.42+.36*j/available,'thumb',.68)
      sync(1.973,'fling',.98);sync(2.081,'runBolt',.98)
      sync(2.378,'lockBolt',1.13);sync(2.595,'case',.68,.74)
      }
      if(p.reload>=(p.sidearm?1.95:2.7)){
        const n=Math.min(capacity(p)-p.clip,p.reserve)
        p.clip+=n;p.reserve-=n;p.reload=-1;p.needsReload=false
      }
    }else if(!elsewhere()&&!state.passive&&(p.needsReload||p.clip===0))reload()
    if(p.clip===capacity(p))p.needsReload=false
    if(p.sinceHit>4.5&&p.hp<100)p.hp=Math.min(100,p.hp+dt*(ducked?19:11))
    if(p.hp<38&&state.time>state.beat){state.beat=state.time+.81;sound.play('heart')}
    game.view(p,state.time)
    if(p.wantsFire>0)fire()
    p.wantsFire=Math.max(0,p.wantsFire-dt)
  }
  function spawn(lane,tx,tz){
    const night=indoorRaid(state.stage)
    const index=(state.front15?state.frontRun.item.base:bodies[state.stage])+state.next+(state.stage==='sortie'?state.patrol*12:0)
    let a=foes.find(o=>o.id===index+6)
    if(!a){
      a=players27.enemy(index+6)
      a.live=false;a.root.visible=false;foes.push(a)
      spots.push(els.spot.appendChild(document.createElement('i')))
    }
    a.setYear16?.(actions15[state.stage]?.year||1937,false)
    resetActor(a,lane+(rand()-.5)*.6,night?-.24:state.height,night?-.76:-30.8)
    a.root.rotation.y=0
    movement.spawn(a,{stage:state.stage,lane,tx,tz,order:state.next,night,ground:state.height})
    if(state.floor===1){
      a.approach.floor=0;a.pos.y=0
      if(Math.abs(a.pos.x-lane)>1.09||distance(a.pos)<6){
        const x=distance(a.pos)<6?(lane<=0?16:-16):lane
        a.pos.x=x;a.pos.z=-30.16
      }
      a.sortieRush=state.next%3===0||state.next%5===1
      if(state.stage==='sortie'&&!game.scene.userData.arcades20?.entry20(a,foes,p)){
        a.root.visible=a.live=false
        return false
      }
    }
    a.carrier=state.stage==='west'&&[1,6,11,16].includes(state.next)
    escort.assign(a,state.next)
    a.rusher=night&&(state.next%3!==2||state.stage==='last')
    a.cd=night?2.45+rand()*1.5:2.4+rand()*1.8
    return true
  }
  function face(a,q,dt){
    const dx=q.x-a.pos.x,dz=q.z-a.pos.z,delta=Math.atan2(dx,dz)-a.root.rotation.y
    a.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*11))
    a.pitch=clamp(Math.atan2(q.y-a.pos.y-1.39+a.crouch*.49,Math.hypot(dx,dz)),-.69,.69)
  }
  function muzzle(a){
    a.fire=1
    return a.muzzle.getWorldPosition(new V())
  }
  function enemyLogic(a,dt){
    if(a.retreat){
      if(state.time-a.retreat>2.85){a.root.visible=a.live=false;return}
      a.aim=0;a.move=1;a.speed=3.25
      const path=a.approach
      const v=path.path[path.index-1]||path.start
      const dx=v.x-a.pos.x,dz=v.z-a.pos.z,dist=Math.hypot(dx,dz)
      if(dist<.16){if(path.index>0)path.index--;else{a.live=false;a.root.visible=false}}
      else{face(a,new V(v.x,a.pos.y+1.16,v.z),dt);a.pos.x+=dx/dist*dt*3.25;a.pos.z+=dz/dist*dt*3.25}
      return
    }
    if(a.stagger>0){
      a.stagger=Math.max(0,a.stagger-dt)
      a.speed=0;a.move=mix(a.move,0,12,dt)
      const leg=a.wound==='leg'
      a.crouch=mix(a.crouch,leg?.965:.44,leg?8:5.7,dt)
      a.pitch=mix(a.pitch,leg?-.46:-.33,8,dt)
      return
    }
    const night=state.night
    if(escort.climbing(a,dt))return
    if(state.floor===1){
      const gap=Math.hypot(p.pos.x-a.pos.x,p.pos.z-a.pos.z,a.pos.y-p.foot)
      if(a.thrustTime<.32)face(a,p.pos,dt)
      if(kit.duel(a,dt,gap))return
      const hunt=(game.scene.userData.district19||(!state.front15&&state.floor===1&&game.scene.userData.arcades20))?.hunt
      if(hunt&&hunt.active(a,state,p)){
        if(hunt.walk(a,dt,state,p,game,foes,face))return
      }else{
        if(a.hunt19||a.hold19)hunt?.reset(a)
        const closing=(state.front15||p.pos.z<3.5)&&a.age>1.2&&(a.sortieRush||gap<6.2)
        if(closing&&orders.pursue(a,dt,face))return
        if(a.chase13&&gap>1.8){a.approach.path=[];a.approach.index=0}
      }
    }
    if((indoorRaid(state.stage)&&a.age>=1.16)||a.inside13){
      a.pos.y=0
      const gap=distance(a.pos)
      if(a.thrustTime<.32)face(a,p.pos,dt)
      if(kit.duel(a,dt,gap))return
      if(a.rusher||gap<4.3){
        const pace=rush(a,dt,state.time)
        a.move=mix(a.move,pace,13,dt);a.aim=mix(a.aim,.65,8,dt);a.crouch=mix(a.crouch,0,11,dt)
        return
      }
    }
    const dx=a.tx-a.pos.x,dz=a.tz-a.pos.z,d=Math.hypot(dx,dz)
    const climbing=indoorRaid(state.stage)&&a.age<1.16
    let walk=0
    if(climbing){
      const u=a.age/1.16
      vaultRoot(a.pos,u);walk=.7
    }else if(!a.hold19){
      const limp=a.wound==='leg'
      walk=movement.move(a,dt*(limp?.74+.26*Math.sin(8*a.age):1),p,state.stage)
    }
    a.move=mix(a.move,walk,12,dt)
    a.crouch=mix(a.crouch,climbing?.62:(a.cover||d<.1&&Math.sin(a.age*1.28+a.id)> .32)?1:0,8,dt)
    a.aim=mix(a.aim,(a.cd<.96||walk<.1?1:.44)*(a.wound==='shoulder'?.75:1),9,dt)
    face(a,p.pos,dt)
    if(climbing){
      // Cross the window squarely. Aim toward the player after the leading
      // foot has passed the inside lip and the support hand is free.
      const u=clamp((a.age/1.16-.58)/.42,0,1)
      a.root.rotation.y=Math.atan2(p.pos.x-a.pos.x,p.pos.z-a.pos.z)*u*u*(3-2*u)
      a.pitch*=u
    }
    const start=aimAt(a,1.41)
    if(a.cd>0||climbing)return
    const visible=game.sight(start,p.pos)
    if(a.hold19&&!visible&&state.floor===1){
      a.cd=.18+.037*(a.id%7)
      return
    }
    if(a.cd<=0&&!climbing){
      a.cd=(2.86+rand()*2.15)/Math.sqrt(dangerLevel())
      const end=p.pos.clone()
      if(!visible)end.set(a.pos.x*.7,1.42,.34)
      const hit=visible&&state.time>=state.volley&&rand()<(.45+.095*night-.125*p.move-.09*p.crouch)*Math.sqrt(dangerLevel())
      if(hit)state.volley=state.time+(night?1.71:2.24)/Math.sqrt(dangerLevel())
      if(!hit){end.x+=(rand()-.5)*1.18;end.y+=rand()*.96-.46}
      const dir=end.clone().sub(start).normalize()
      const dist=state.front15||state.floor?throughPane(start,dir,Math.min(58,start.distanceTo(end)+9),{}):game.wallDistance(start,dir,Math.min(58,start.distanceTo(end)+9))
      const impact=start.clone().addScaledVector(dir,dist)
      if(state.place==='room')game.scene.userData.windowGlass?.trace(start,dir,dist)
      orders.incoming(start,impact);perform.alarm(impact,start,'enemy')
      const gun=muzzle(a);effects.tracer(gun,impact);posSound('enemy',a.pos,.8)
      if(hit)damage((14+rand()*6)*dangerLevel(),a.pos)
      else{
        materialHit(impact,dir)
        effects.impact(impact,.64)
        if(visible){sound.play('whiz',rand()-.5,.76);p.suppression=1
          if(!crouching()&&p.pos.z<2.5)combatVoice('close',1,state.stage==='first'?1:23,3.6)
        }
        else posSound('impact',impact,.5)
      }
    }
  }
  function march(a,dt){
    const phase=state.route,s=state.stage
    a.aim=0
    if(phase>=5){
      a.move=0;a.crouch=a.id===1?.581:0
      const gun=a.root.getObjectByName('gun')
      if(gun)gun.visible=false
      if(a.id===1&&(s==='sign'||s==='deliver'||s==='finale')){
        const mark=game.pen23.result
        const forward=mark.active?mark.tip:jobs.sign.goal[2]
        const point=s==='finale'&&state.elapsed>1.123?p.pos:forward
        face(a,point,dt)
        a.crouch=s==='sign'?.581:.533
      }else face(a,p.pos,dt)
      return
    }
    if(phase<2){a.move=0;a.crouch=1;face(a,p.pos,dt);return}
    if(a.injured)a.injured=false
    const offset=[1.3,-.44,-1.34][a.id],lane=[-.81,.63,-.19][a.id]
    const march=clamp(p.pos.x-(-2.18)+offset,0,19.18)
    let x=-2.18+march,z=-12+lane
    if(phase>=3){
      if(a.pos.x<16){x=17;z=-12+lane}
      else {x=17+lane;z=clamp(p.pos.z+offset,-12,phase===4?4.36:3.17)}
    }
    const dx=x-a.pos.x,dz=z-a.pos.z,d=Math.hypot(dx,dz),walking=d>.12
    a.move=mix(a.move,walking?1:0,14,dt)
    a.crouch=mix(a.crouch,exit09Firing(state.time)&&phase===2&&!walking?1:0,9,dt)
    if(walking){
      const v=Math.min(d,dt*(a.id===1?5.52:6.12))
      a.pos.x+=v*dx/d;a.pos.z+=v*dz/d
      face(a,a.pos.clone().add(new V(dx,1.39,dz)),dt)
    }else face(a,p.pos,dt)
  }
  function allyLogic(a,dt){
    const deploy=!!state.wave
    if(state.front15&&state.casualty15&&a.id===2){a.aim=0;a.crouch=.56;a.move=0;return}
    if(crossing.has(state.stage)){march(a,dt);return}
    if(a.id===0&&state.stage==='seal'&&state.aisle?.length){
      if(state.line?.actor===0&&state.line.look19===1&&distance(a.pos)<5.91){
        a.aim=0;a.speed=a.move=0;face(a,aimAt(friends[1],1.52),dt);return
      }
      const goal=state.aisle[0],delta=goal.clone().sub(a.pos),len=delta.length()
      if(len>.002){
        face(a,goal.clone().setY(1.44),dt)
        a.pos.addScaledVector(delta,Math.min(1,dt*3.67/len))
        a.aim=0;a.move=mix(a.move,.94,10,dt)
      }
      if(len<.063)state.aisle.shift()
      return
    }
    if(a.injured){
      if(!atStation(a)&&state.passive&&(distance(a.pos)<5||state.line?.actor===1))face(a,p.pos,dt)
      a.aim=0;a.crouch=state.stage==='write'?.815:1;return
    }
    if(state.front15&&state.passive){companies.wait(a,dt);return}
    if(state.passive){a.aim=0;a.move=0;if(state.place==='roof'&&a.id===0)face(a,new V(1.8,3.32,50.4),dt);else if(distance(a.pos)<5)face(a,p.pos,dt);return}
    if(a.id===0&&state.stage==='supply'){face(a,p.pos,dt);return}
    if(!deploy){
      if(a.id===0&&(state.stage==='westpost'||state.stage==='rearguard'||state.stage==='siege')){orders.act(a,dt);return}
      if(a.id===0&&state.day===27&&a.pos.z>1.08&&state.stage==='post'){
        a.pos.z=Math.max(1.03,a.pos.z-dt*2.37);a.move=1
        face(a,new V(-1.34,1,-3),dt);return
      }
      a.speed=0;a.move=mix(a.move,0,10,dt)
      a.aim=mix(a.aim,.23,7,dt);a.crouch=mix(a.crouch,state.day===26?.13:.52,6,dt)
      return
    }
    const partner=state.front15||state.stage==='sortie'&&state.floor===1?partner19.act(a,dt):null
    const target=partner?.active?partner.target:orders.act(a,dt)
    if(!target||a.cd>0)return
    const to=aimAt(target,1.215)
    to.x+=(rand()-.5)*Math.min(1.15,.043*target.pos.distanceTo(a.pos)+.31)
    if(partner?.active?!partner19.line(a,to):!orders.mayFire(a,target,to)){a.cd=.19;return}
    if(state.front15||partner?.active){
      const from=aimAt(a,1.35),d=to.distanceTo(from)
      if(throughPane(from,to.clone().sub(from).normalize(),d,{})<d-.023){a.cd=.27;return}
    }
    a.cd=1.62+rand()*1.63
    if(!partner?.active)orders.fired(a,a.cd)
    a.shots14++
    effects.tracer(muzzle(a),to);posSound('ally',a.pos,.69)
    target.taken++
    if(target.age>(state.floor===1?3.3:5)&&target.taken>=2&&rand()<(indoorRaid(state.stage)?.26:.57)){
      target.strike={dx:target.pos.x-a.pos.x,dz:target.pos.z-a.pos.z,high:'torso',blast:false}
      target.hit=1;down(target,false)
    }
  }
  function actors(dt){
    if(state.stage==='sign'&&!state.pen23ready){
      const line=dialog.find(x=>x.actor===1&&x.index===19)
      if(!line||state.time>=line.start+.368||state.actionProgress>0)state.pen23ready=true
    }
    const writing23=state.place==='exit'?game.pen23.pose(state,state.time):null
    for(const group of [foes,friends])for(const a of group){
      if(!a.root.visible)continue
      a.age+=dt;a.cd-=dt;a.hit=Math.max(0,a.hit-dt*4.3);a.fire=Math.max(0,a.fire-dt*7.6)
      if(!a.live){
        a.death=Math.min(1,a.death+dt*(.84+.048*(a.id%4)+(a.crouch>.5?.12:0)))
        if(a.drop){
          const d=a.drop
          d.t+=dt
          const f=clamp(d.t/.428,0,1)
          a.pos.z=d.z+(d.land-d.z)*f*(2-f)
          a.pos.y=Math.max(d.ground,d.y+.45*d.t-4.905*d.t*d.t)
        }
        const groundContact=!a.drop||a.pos.y<=a.drop.ground+.06
        if(groundContact&&a.death>.54&&!a.clatter){a.clatter=true;posSound('rifleDrop',a.pos,.7)}
        if(groundContact&&a.death>.68&&!a.landed){
          a.landed=true;posSound('bodyFall',a.pos,.93);effects.landing(a.pos,a.root.rotation.y,a.forward??a.drop?.inside)
        }
        if(a.retire<=state.time){a.root.visible=false;continue}
      }else if(a.side==='enemy'){
        enemyLogic(a,dt)
        if(state.floor===1||a.inside13||indoorRaid(state.stage)&&a.age>=1.16)separate(a,dt)
      }
      else allyLogic(a,dt)
      if(a.side==='ally')partner23(state,a,p,friends,game,dt)
      const talk=a.side==='ally'&&state.talking===named[a.id]?1:0
      const voice19=talk?sound.voiceLevel?.():undefined
      const action19=perform.update(a,dt,voice19)
      if(a.side==='ally')expression23(a,action19)
      const checkOnPlayer=a.side==='ally'&&(a.injured||talk||a.id===0&&state.stage==='supply')
      const angle=Math.atan2(camera.position.x-a.pos.x,camera.position.z-a.pos.z)-a.root.rotation.y
      let attention=checkOnPlayer?Math.atan2(Math.sin(angle),Math.cos(angle)):undefined
      if(state.intro&&a.id===0){
        const t=state.time
        // Check the north windows between the first greeting and the order.
        attention+=.39*Math.exp(-(((t-3.51)/.42)**2))-.12*Math.exp(-(((t-1.53)/.34)**2))
      }
      const climb=indoorRaid(state.stage)&&a.side==='enemy'&&a.live&&a.age<1.16?a.age/1.16:a.live?a.climb13??-1:-1
      a.pose({profile:a.profile,disarmed:state.gunAway&&a.side==='ally',time:state.time,age:a.age,move:a.move,speed:a.speed,crouch:a.crouch,aim:a.aim,
        writer23:a.side==='ally'&&a.id===1?writing23:null,
        wade17:state.place==='dujiang'&&a.pos.z>5?.29:0,
        lean14:a.lean14||0,pressure14:a.pressure14||0,alert14:a.alert14||0,
        stance14:a.stance14,signal15:a.signal15||0,cover15:a.cover15||0,reload15:a.reload15??-1,
        cue:a.side==='ally'&&a.id===0&&state.stage==='supply'?{time:state.time,target:ammo}:null,
        fallForward:a.live?undefined:a.drop?.inside??a.forward,
        bayonet:a.side==='enemy',thrustTime:a.live?a.thrustTime:-1,parried:a.live?a.parried:-1,
        strike:a.strike,lowWound:atStation(a),heard:!!state.talking,fallHeight:a.drop?Math.max(0,a.pos.y-a.drop.ground):0,
        hit:a.hit,hitSide:a.hitSide,hitHigh:a.hitHigh,fire:a.fire,death:a.death,pitch:a.pitch,distance:a.pos.distanceTo(p.pos),talk,
        action19,ramp19:a.ramp19,night19:state.night,voiceLevel:voice19,articulation:talk?sound.articulation?.():undefined,
        climb,ladder:a.live?a.ladder13??-1:-1,attention,injured:a.injured,bandaged:a.injured&&state.stage!=='aid'&&state.stage!=='breach',
        bandaging:state.stage==='aid'?state.hold/1.55:0})
    }
  }
  function explodes(){
    let x=rand()*26-13,z=-5-rand()*17
    if(state.floor===1&&state.stage==='sortie'){x=state.elapsed<8?4.4:rand()*27-13;z=-16.6-rand()*4}
    if(state.stage==='supply'||state.stage==='post'){x=-10+rand()*16;z=-55-rand()*4}
    if(state.stage==='first'&&state.elapsed<7){x=4.4;z=-16.6}
    else if(state.stage==='first'&&state.elapsed<14){x=-5.2;z=-35.12}
    if(state.stage==='second'&&state.elapsed<7){x=19.3;z=-14}
    const site=new V(x,(state.floor===1?0:ground)+.48,z)
    effects.burst(site,1.15);orders.shock(site,8)
    game.scene.userData.garrison13.strike(site,1.15,state)
    p.shake=.024;posSound('boom',new V(x,0,z),1.7)
  }
  function bombard(dt){
    if(elsewhere()||!state.wave||state.broken||state.cleared||indoorRaid(state.stage)||![1,2].includes(state.floor))return
    const s=state.stage
    const plan=s==='sortie'?[[4.47,-3.74,1.72,-.185,1.21],[12.8,7.52,.96,.135,1.36],[22.4,11.52,1.96,-.16,1.14]]:
      s==='first'?[[8.42,-3.74,1.72,-.17,1.24],[17.3,-.83,.92,.098,1.04]]:
      s==='second'?[[7.32,7.52,.96,.149,1.36],[15,4.24,2.71,4.93,1.13]]:
      s==='press'?[[4.8,-12.28,2.42,.08,1.22],[16.8,-16.8,1.02,.092,1.23]]:
      s==='west'?[[8.6,-8.75,1,.088,1.21]]:
      s==='blockade'?[[6.3,15.7,1.03,.08,1.18],[16.22,12.16,2.72,4.82,1.24]]:
      s==='stand'?[[7.3,4.18,1.97,-.1,1.12],[16.53,-.29,1.02,.09,1.08]]:[]
    const row=plan[state.shell]
    if(!row)return
    const [when,x,y,z,power]=row
    const impact=new V(x,y+(state.floor===1?4.15:0),z)
    if(state.elapsed>=when-.47&&state.elapsed<when-.47+dt)posSound('whiz',impact,1.25)
    if(state.elapsed<when)return
    state.shell++
    effects.burst(impact,power)
    posSound('boom',impact,1.72)
    orders.shock(impact,7.8)
    game.scene.userData.garrison13.strike(impact,power,state)
    p.shake=Math.max(p.shake,.03/(1+impact.distanceTo(p.pos)*.13))
    state.shellShake=.73
  }
  function newPatrol(){
    if(state.patrol>=15){note('本区各路进攻已退　·　仍可继续探索');return}
    state.patrol++;state.sortieReady=false;state.fallen=state.next=state.elapsed=state.cleared=state.shell=0
    state.volley=state.time+1.22;state.boom=state.time+5.7
    state.wave=movement.prepare('sortie',waves.sortie.slice(0,Math.min(12,189-12*state.patrol)))
    orders.reset();note('街口又有人了　·　第 '+(state.patrol+1)+' 批')
  }
  function contextual(dt,s,task){
    const [,message,target]=task.goal
    const near=distance(target)<task.radius
    if(s==='cross'){
      const hot=exit09Firing(state.time)
      const phase=state.time%4.8
      if(hot)state.signal=false
      if(!hot&&!state.signal&&phase>=1.92&&phase<2.08&&p.pos.x<.1&&state.lullCalls<2){
        if(lull()){say(0,32);state.signal=true;state.lullCalls++}
      }
      state.fireCd-=dt
      if(hot&&state.fireCd<=0){
        state.fireCd=.28
        const gun=new V(5.8,1.33,-32.4)
        posSound('enemy',gun,1.19)
        if(p.pos.x>0&&p.pos.x<12){
          p.suppression=1
          sound.play('whiz',rand()-.5,.86)
          damage((crouching()?9:17)*dangerLevel(),gun)
        }
      }
      if(!near)return hot?'机枪扫射　·　留在掩体后':'<kbd>Shift</kbd> 趁停火跑过路口'
    }
    if(!near||!p.grounded){
      if(s==='sign'||s==='arrive')state.inkProgress23=state.hold||state.inkProgress23||0
      state.hold=0;state.actionProgress=state.inkProgress23?state.inkProgress23/task.secs:0;return ''
    }
    if(!task.secs){stage(task.next);return ''}
    if(s==='sign'){
      const reach=dialog.find(q=>q.actor===1&&q.index===19)
      if(reach&&state.time<reach.start+1.12)return '把仓单铺在信纸旁边'
    }
    if(s==='finale'&&!lull())return state.line?.index===26?'听老周点名':''
    const pressed=held('KeyE')||held('Enter')
    if(pressed){
      if((s==='arrive'||s==='sign')&&state.inkProgress23){state.hold=state.inkProgress23;state.inkProgress23=0}
      if(!state.hold){
        if(s==='raise'&&!heard.has('rope')){heard.add('rope');say(0,16,.17)}
        if(s==='assist'&&!heard.has('arm')){heard.add('arm');say(1,16)}
        const cue=({sign:'pencil',arrive:'pencil',fire:'sand',raise:'rope'})[s]
        if(!cue||state.time>=(state.cueEnd||0)){
          sound.play(cue||'use',0,cue?1:.64)
          if(cue)state.cueEnd=state.time+task.secs
        }
      }
      if(s==='sign'&&state.hold>1.607&&state.time-state.pencilAt23>1.993&&(state.hold<3.21||state.hold>4.74)){
        sound.play('scratch23',.115,.618);state.pencilAt23=state.time
      }
      state.hold=Math.min(task.secs,state.hold+dt)
    }else{
      if(s==='arrive'||s==='sign')state.inkProgress23=state.hold||state.inkProgress23||0
      state.hold=0
    }
    const u=state.actionProgress=(state.hold||state.inkProgress23||0)/task.secs
    if(s==='raise'){
      const f=Math.min(1,u/.24)
      state.flag=.14*f*(2-f)+.86*Math.max(0,(u-.46)/.54)
    }
    if(pressed){
      // Only while holding the interaction key, ease toward the actual prop.
      // Releasing the key immediately gives the player the optical axis back.
      let v=target
      if(s==='raise')v=new V(.46,1.85+3.27*state.flag,50.41)
      else if(s==='viewFlag'||s==='warn')v=s==='warn'?new V(-3.65,.006,106.08):new V(4,-15.2,110)
      else if(s==='sign'||s==='deliver')v=new V(35.5,.75,12)
      const yaw=Math.atan2(p.pos.x-v.x,p.pos.z-v.z),d=yaw-p.yaw
      const k=1-Math.exp(-dt*5)
      p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k
      p.pitch+=k*(clamp(Math.atan2(v.y-p.pos.y,Math.max(.45,distance(v))),-1.12,1.19)-p.pitch)
    }
    if(u>=1){
      if(s==='seal')note('对外报称八百人。',3)
      if(s==='warn')note('西　·　敌人正沿西墙逼近',4)
      if(s==='raise'){state.flag=1;sound.play('cheer',-.24,1);note('苏州河南岸传来一阵欢呼',3.5)}
      if(s==='orders')note('撤退命令　·　先送伤员离开',4)
      if(s==='arms'){state.gunAway=true;state.route=5}
      if(s==='collect')note(stageChoice[state.choice-1],5)
      if(s==='sign')note('仓单、信纸，都有了阿满的字。',3.18)
      if(s==='finale'){
        const start=state.time+.12
        dialog.push({who:'沈砚',actor:-1,text:'到！',start,end:start+1.48})
        say(0,33,1.96)
      }
      go(task.next)
      return ''
    }
    return '按住 <kbd>E</kbd> '+task.verb+(u>0?'　'+Math.floor(100*u)+'%':'')
  }
  function react(s,t){
    // These cues depend on the player's actions or position. Do not issue
    // instructions after the player has already reached the next objective.
    const once=(key,condition,actor,index)=>{
      if(!condition||heard.has(key)||!lull())return
      heard.add(key);say(actor,index)
    }
    if(state.front15)return
    if(s==='aid'&&heard.has('armPain'))once('forearm',distance(aid)<3.55&&state.hold<.16,1,54)
    if(s==='east')once('hurry',t>3.76&&distance(friends[1].pos)>6.41,1,52)
    if(s==='deliver'&&distance(friends[1].pos)<6.32&&!heard.has('tell')&&lull()){
      heard.add('tell')
      say(1,18,.058,{carry:['sign']})
    }
    if(state.wave&&!state.broken&&state.floor===2){
      const blast=state.lastShell19,near=distance(friends[0].pos)<13
      const stock=p.sidearm?p.other[0]+p.other[1]:p.clip+p.reserve
      if(near&&stock>0&&stock<=3&&state.time>lastVoice+3.8)once('low19',true,0,56)
      if(!state.stats.gift19&&s==='second'&&friends[1].live&&!friends[1].injured&&
        distance(friends[1].pos)<3.11&&stock<=3&&game.sight(aimAt(friends[1]),p.pos)&&lull()){
        // A small, once-only hand-off from the nearest friendly. Its
        // inventory follows the campaign and cannot be farmed on a loop.
        state.stats.gift19=1
        say(1,56,.03)
        if(p.sidearm)p.other[1]+=2
        else p.reserve+=2
        friends[1].signal15=.84
        sound.play('grabClip',.21,.67)
        note('阿满递来两发步枪弹',1.71)
      }
      if(blast&&state.time-blast.at<.62&&blast.power>1.09){
        if(s==='first'&&blast.d<7.64)once('falling19',friends[1].root.visible,1,57)
        else if(near&&blast.d<5.18)once('takeCover19',true,0,54)
      }
      if(s==='second'&&t>11.12&&!heard.has('roll19')&&friends[1].root.visible&&lull()){
        heard.add('roll19')
        say(0,53,.03,{look:1});say(1,53,0,{gap:.156,look:0})
      }
      if(s==='stand'&&state.convoy?.stalled&&state.convoy.progress>.46)once('late19',near&&t>13.8,0,58)
      if(near&&p.drop16)once('gap19',true,0,57)
    }
    if(s==='seal')once('sack',distance(jobs.seal.goal[2])<5.3&&distance(friends[0].pos)<5.7&&state.hold<.88,0,28)
    if(s==='warn')once('look',t>4&&distance(jobs.warn.goal[2])>5.4,0,11)
    if(s==='rescue')once('medicine',distance(friends[1].pos)<4.9,1,11)
    if(s==='parcel'){
      once('read',distance(friends[1].pos)<3.5&&t>3.45,1,12)
      once('parcel',distance(jobs.parcel.goal[2])<5.8&&state.hold<.6,0,15)
    }
    if(s==='orders')once('ring',t>1.58&&distance(jobs.orders.goal[2])>3.5,0,21)
    if(s==='second'&&t>6.45&&t<6.7&&p.pos.x<7)combatVoice('watch',1,26,3.6)
    if(s==='cross'&&t>.36&&t<.48&&p.pos.x<0)once('wait',true,0,36)
    if(s==='south')once('madeIt',distance(friends[1].pos)<5.9,1,22)
  }
  function pressure(s,dt){
    if(state.broken)return
    const [,duration,threshold]=contests[s],t=state.elapsed
    const convoy=state.convoy
    if(convoy)escort.advance(dt)
    else if(p.pos.z<=4.8&&t-(state.lastEngaged??-99)<5.2)state.holdLine+=dt
    if(state.call&&state.place==='roof'){
      if(state.supportAt>t)note('机枪组换弹中　'+Math.ceil(state.supportAt-t)+' 秒',.88)
      else{
        const v=camera.getWorldDirection(new V())
        let target,score=.886
        for(const a of foes)if(a.live){
          const q=aimAt(a)
          const dot=q.clone().sub(p.pos).normalize().dot(v)
          if(dot>score&&game.sight(p.pos,q)){score=dot;target=a}
        }
        if(!target)note('对准街上能看清的敌群，再按 T',1.3)
        else{
          state.supportAt=t+4.7;state.spotted++;state.lastEngaged=t
          const origin=target.pos.clone(),m=origin.clone().set(p.pos.x+3,1.2,1.04)
          let i=0
          for(const a of [target,...foes])if(a.live&&a.pos.distanceTo(origin)<5.9&&i<4){
            const q=aimAt(a)
            effects.tracer(m,q);effects.strike(q,v)
            a.strike={dx:q.x-m.x,dz:q.z-m.z,high:'torso'}
            a.hit=1;down(a,false);i++
          }
          sound.play('ally',.44,1.16);posSound('collapse',origin,.48)
          note('机枪组已压住这个街口',1.4)
        }
      }
    }
    state.call=false
    if(state.field&&convoy?.stalled&&(convoy.why==='靠近队伍护送'||convoy.why==='清除闯入的敌兵'||convoy.why==='阻止攀窗'))state.returnLine=true
    const done=convoy?convoy.done:
      s==='west'?state.tagged>=4:
      s==='roofhold'?state.spotted>=3||state.fallen>=threshold+3:state.holdLine>=duration
    if(!done)return
    state.next=state.wave.length;state.broken=true
    for(const a of foes)if(a.live){
      a.retreat=state.time
      if(a.approach.path.length)a.approach.index=Math.min(a.approach.path.length,a.approach.index)
    }
    note(s==='stand'?'伤员已通过东门':s==='west'?'西墙保住了':s==='first'?'最后一队人过街了':'接防的弟兄到了',2.53)
  }
  function story(dt){
    const s=state.stage,t=state.elapsed,list=state.wave
    if(!state.visiting)react(s,t)
    if(!state.front15&&state.floor>0&&state.stage!=='collapse16'&&state.shellShake>0&&lull()&&!heard.has('beam19')&&friends[0].root.visible&&distance(friends[0].pos)<14){
      if(game.scene.userData.structure15.snapshot().pending){
        heard.add('beam19');say(0,52,.035)
      }
    }
    if(state.stage==='collapse16'){
      els.interact.hidden=true;p.use=false
      return
    }
    if(state.front15){
      state.map=held('Tab')
      const event19=papers.tick(dt)
      const job=local.prompt(dt)
      const str=p.wrap19>0||papers.following&&event19?event19:job||event19||''
      if(!state.done){
        els.interact.hidden=!str
        if(els.interact.innerHTML!==str)els.interact.innerHTML=str
        p.use=false
        if(state.wave&&state.time>=state.boom){
          state.boom=state.time+7+3.5*rand()
          const at=new V(-15+30*rand(),.14,-7-11*rand())
          const district=game.scene.userData.district19
          // Artillery alternates between the open ground, the actual street
          // cover and an exposed bearing face. Recheck occupancy after each hit.
          if(district){
            const n=(state.frontRun.salvo19||0)
            state.frontRun.salvo19=n+1
            if(n%3!==2){
              let best=Infinity
              for(const q of district.parts){
                if(q.broken||q.immune||q.Z>-4||q.level>0||q.Z< -27||q.Y>3.5||q.box.distanceToPoint(p.pos)<4.85)continue
                if(n%3===0?!q.bearing:q.kind!=='sack'&&q.kind!=='crate')continue
                const d=q.box.distanceToPoint(at)
                if(d<best){best=d;state.frontRun.hit19=q}
              }
              if(best<Infinity){
                const q=state.frontRun.hit19
                q.box.clampPoint(at,at)
                at.y=q.bearing?Math.min(q.Y,1.13+rand()*.88):q.Y
              }
              state.frontRun.hit19=null
            }
            posSound('whiz',at,.58)
          }
          local.workers.alarm(at,1.24)
          effects.burst(at,1.2);posSound('boom',at,1.32);orders.shock(at,6)
        }
      }
      return
    }
    if(state.duty){
      state.map=held('Tab')
      const str=duty.step(dt)
      els.interact.hidden=!str
      if(els.interact.innerHTML!==str)els.interact.innerHTML=str
      return
    }
    const routed=watch.story(dt)
    // A stair hint must not suspend live attackers or the final all-clear.
    // Travel and separate floors still own the input until the player returns.
    let action=routed??''
    if(routed!==null&&(!list||elsewhere()||state.trip))action=routed
    else if(jobs[s]){
      action=contextual(dt,s,jobs[s])
    }else if(s==='supply'&&distance(ammo)<2.26){
      action='<kbd>E</kbd> 领取步枪弹'
      if(p.use){sound.play('use');p.reserve=5;p.clip=5;p.grenades=1;p.sidearm=false;stage('post');note('领到两排步枪弹　·　共 10 发，手榴弹 1 枚')}
    }else if(s==='post'&&p.pos.z<1.72&&Math.abs(p.pos.x)<1.66){stage('first')}
    else if(s==='east'&&p.pos.z<1.72&&Math.abs(p.pos.x-8)<1.7){stage('second')}
    else if(list){
      while(state.next<list.length&&t>=list[state.next][0]){
        if(!spawn(...list[state.next].slice(1)))break
        state.next++
        if(s==='first'&&state.next===1)say(0,2,.14)
        if(s==='press'&&state.next===1)say(0,30,.1)
        if(s==='stand'&&state.next===1)say(0,41,.1)
        if(s==='second'&&state.next===4)combatVoice('wall',0,4,3.1)
      }
      if(contests[s])pressure(s,dt)
      if(state.next===list.length&&!foes.some(a=>a.live)&&(!state.convoy||state.convoy.done)){
        if(s==='sortie'){
          if(!state.sortieReady)note('街面暂时安全　·　自由巡查，按 N 接应下一队',4.7)
          state.sortieReady=true;state.cleared=state.time
        }else if(state.field){
          if(!state.returnLine)note('交火结束　·　返回原防线交接',3.74)
          state.returnLine=true
        }else{
        if(!state.cleared){state.cleared=state.time;note('阵地暂时安全',1.6)}
        if(state.time-state.cleared>1.9&&(!state.broken||!foes.some(a=>a.retreat&&a.live))){
          state.cleared=0
          go(advance[s])
        }
        }
      }else state.cleared=0
    }else if(s==='aid'){
      if(distance(aid)<3.54&&game.sight(p.pos,aid)&&!heard.has('armPain')){
        state.noteUntil=0
        heard.add('armPain');say(1,4,.03,{carry:['rally']})
      }
      if(reachable(game,p)){
        if(treating()){
          state.hold+=dt
          const k=1-Math.exp(-dt*6),d=Math.atan2(p.pos.x-aid.x,p.pos.z-aid.z)-p.yaw
          p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k
          p.pitch+=(Math.atan2(.47-p.pos.y,distance(aid))-p.pitch)*k
        }
        else state.hold=0
        action=p.toss>0||p.reload>=0?'':'按住 <kbd>E</kbd> 包扎　'+Math.min(100,Math.floor(state.hold/1.55*100))+'%'
        if(state.hold>=1.55){sound.play('use');p.hp=100;stage('rally');note('包扎完成　·　老周在西北角等你')}
      }else state.hold=0
    }else if(s==='write'&&distance(desk)<2.1){
      const waiting=!lull()
      action=waiting?(state.elapsed>2.8?'听他们说话　·　<kbd>Enter</kbd> 先写信':'听他们说话'):'<kbd>E</kbd> 拿起铅笔'
      if(p.use&&!waiting){sound.play('use');state.done=true;callbacks.letter()}
    }
    const cache=stations[state.floor]
    if(!action&&cache&&distance(cache)<2.13&&s!=='supply'&&!state.gunAway&&p.hasPistol!==undefined){
      action=p.packs[state.floor]?'<kbd>E</kbd> 领取一包弹药　余 '+p.packs[state.floor]+' 包':'弹药箱已空　·　去三楼取弹'
      if(p.use)kit.replenish(state.floor)
    }
    if(!action&&!elsewhere()&&!state.passive&&s!=='supply'){
      if(p.reload>=0)action='装填中　'+Math.floor(p.reload/(p.sidearm?1.95:2.7)*100)+'%'
      else if(!p.reserve&&!p.clip)action=p.hasPistol&&p.other[0]+p.other[1]?'<kbd>'+(p.sidearm?'1':'2')+'</kbd> 换枪　 ·　V 出刀':'缺弹　·　寻找弹药箱或按 V 出刀'
      else if(crouching()&&!state.night&&p.pos.z<1.9)action=standKeys()+' 起身射击'
    }
    bombard(dt)
    if(state.time>=state.boom&&!elsewhere()&&!state.passive&&!state.sortieReady&&(state.place==='room'||state.floor===1)){
      state.boom=state.time+(s==='first'&&t<7?7.5:10+rand()*10);explodes()
    }
    if(els.interact.hidden!==!action)els.interact.hidden=!action
    if(els.interact.innerHTML!==action)els.interact.innerHTML=action
    p.use=false
  }
  function marker(at,label){
    const el=els.guide
    el.hidden=!at
    if(!at)return
    const pt=game.project(at),dist=distance(at)
    let x=pt.front?pt.x:pt.x<0?-1:1,y=pt.front?pt.y:0
    el.style.left=(50+clamp(x,-.83,.83)*50)+'%'
    const lifted=state.duty?.on&&pt.front&&Math.abs(pt.x)<.26&&Math.abs(pt.y)<.33
    let top=50-clamp(y,-.54,.57)*50-(lifted?8:0)
    if(state.front15){
      // Preserve the bearing. While the heading is visible, its
      // nameplate must not cover the chapter title or its first line.
      if(state.time<state.cardUntil&&x<.071&&top<46)top=46
      if(state.frontRun?.shift24&&Math.abs(x)<.59)top=Math.min(59,Math.max(28,top))
    }
    el.style.top=top+'%'
    el.querySelector('span').textContent=label+'　'+Math.ceil(dist)+' 米'
  }
  const hudText=(node,value)=>{if(node.textContent!==String(value))node.textContent=value}
  function display(){
    const s=state.stage,night=state.night,t=state.time,list=state.wave,alive=foes.filter(a=>a.live)
    const dusk=s==='dusk'
    els.hud.hidden=false
    els.hud.classList.toggle('cinematic',dusk||state.intro||!!state.travel)
    els.hud.classList.toggle('unarmed',state.passive||elsewhere())
    els.showtime.classList.toggle('opening',!dusk)
    els.fade.style.opacity=state.link?0:clamp(1-t*1.7,0,1)
    els.showtime.hidden=t>=state.cardUntil||dusk&&state.elapsed<4.3
    els.showtime.style.opacity=Math.min(1,(state.cardUntil-t)*1.85)
    directVoices()
    if(state.front15){
      get('orders11').hidden=true
      const cur=state.frontRun
      const memory=get('memory11')
      memory.hidden=!cur||!cur.spoken22||t>cur.until22||state.map||!!state.travel||!!state.talking||t<state.cardUntil||t<cur.after22
      if(!memory.hidden)hudText(memory,cur.spoken22)
    }else watch.overlay()
    if(dusk||state.intro||state.travel){
      if(state.front15)map28.clear()
      els.tips.innerHTML=state.intro?'<span><kbd>Enter</kbd>跳过开场</span>':''
      return
    }
    els.note.hidden=state.noteUntil<t
    els.stage.textContent='10 月 '+state.day+' 日   ·   '+(state.floor?floorNames[state.floor]:state.goal[0])
    if(state.floor===1&&!state.front15&&p.pos.z<0){
      const shop=game.scene.userData.arcades20?.locate(p.pos.x,p.pos.z,p.pos.y)
      if(shop){
        const level=Math.min(shop.levels-1,Math.max(0,Math.round((p.foot-.5)/shop.rise)))
        els.stage.textContent='10 月 '+state.day+' 日　·　'+shop.label+' '+['一楼','二楼','三楼'][level]
      }
    }
    els.objective.textContent=s==='sortie'&&!state.visiting?(state.sortieReady?'自由巡查　·　N 接应下一队':p.pos.z<-.12?'压住街口，掩护战友':'从北门或西破口出击'):state.field&&!state.returnLine?'在街面截住进攻':state.visiting&&!state.trip?'沿楼梯返回'+floorNames[state.homeFloor]:contests[s]?.[0]||state.goal[1]
    const task=contests[s]
    get('progress').textContent=!list?'':state.broken?'撤退中':!task?state.next-alive.length+' / '+list.length:
      s==='west'?state.tagged+' / 4':s==='first'?Math.min(state.fallen,task[2])+' / '+task[2]:
      s==='roofhold'?state.spotted+' / 3':Math.max(0,Math.ceil(task[1]-state.holdLine))+' 秒'
    if(task&&!state.broken&&p.pos.z>4.8&&s!=='west'&&s!=='first'&&s!=='roofhold')els.objective.textContent='回到射击口继续掩护'
    const h=state.convoy
    if(state.losses?.length&&state.map)els.stage.textContent+='　·　伤 '+state.wounded13.length+'　阵亡 '+state.losses.length
    if(h&&!state.broken&&!elsewhere()&&!state.returnLine){
      get('progress').textContent=Math.floor(h.progress*100)+'%'
      els.objective.textContent=h.stalled?h.why:s==='stand'?'担架正在转移':'队伍正在通过'
    }
    const dir=(-p.yaw*180/pi%360+360+north28(state))%360
    els.heading.textContent=['北','东北','东','东南','南','西南','西','西北'][Math.round(dir/45)%8]+'　'+String(Math.floor(dir)).padStart(3,'0')+'°'
    const critical=p.hp<40
    get('direction').hidden=p.hp>=100||p.sinceHit>1.36
    get('direction').style.transform='translate(-50%,-50%) rotate('+(state.attackAngle+p.yaw)+'rad)'
    get('direction').style.opacity=Math.min(1,1.36-p.sinceHit)
    get('gren').textContent=p.grenades?'G  × '+p.grenades:''
    els.health.style.color=critical?'#ff8870':'#f7eacc';els.health.querySelector('i').style.width=p.hp+'%'
    els.health.querySelector('span').textContent=p.crouch>.5?'蹲伏':critical?'寻找掩体':''
    hudText(els.clip,String(p.clip).padStart(2,'0'));hudText(els.reserve,p.reserve)
    hudText(els.ammo.querySelector('p'),p.sidearm?'驳壳枪':'中正式步枪')
    const count=capacity(p)
    if(state.lastRounds15!==count*12+p.clip){
      state.lastRounds15=count*12+p.clip
      rounds.forEach((r,i)=>{r.hidden=i>=count;r.style.opacity=i>=count-p.clip?1:.22})
    }
    els.reticle.style.opacity=1-Math.max(p.ads,p.run,p.lower,p.reload>=0?1:0)
    els.reticle.style.setProperty('--gap',(6+p.move*6+Math.max(0,.3-p.shot)*49)+'px')
    els.hitmark.style.opacity=clamp((state.hitUntil-t)*7.65,0,1)
    const age=clamp((.235-state.hitUntil+t)/.235,0,1)
    els.hitmark.style.transform='translate(-50%,-50%) rotate(45deg) scale('+(.84+.58*Math.exp(-age*7)+.09*age)+')'
    const heldAim=p.ads>.4, needAmmo=!p.reserve&&!p.clip&&!state.passive&&s!=='supply'&&state.place==='room'
    let visible=0,nearest,dist=Infinity
    for(let i=0;i<foes.length;i++){
      const a=foes[i],div=spots[i]
      if(!a.live||elsewhere()||a.retreat){if(!div.hidden)div.hidden=true;continue}
      let shown=false
      div.classList.toggle('runner',!!a.carrier)
      const target=aimAt(a,1.34),pt=game.project(aimAt(a,1.98)),d=distance(a.pos)
      if(pt.front&&Math.abs(pt.x)<.99&&Math.abs(pt.y)<.99&&game.sight(p.pos,target)){
        visible++
        if(options.level!=='hard'&&(!heldAim||options.level==='easy'||night)){
          shown=true
          if(div.hidden)div.hidden=false;div.style.left=50+pt.x*50+'vw';div.style.top=50-pt.y*50+'vh'
        }
      }
      if(!shown&&!div.hidden)div.hidden=true
      if(d<dist){nearest=a;dist=d}
    }
    const guide=watch.guidance()
    if(state.stage==='collapse16'){
      els.stage.textContent='结构试验　·　虚构破坏演示'
      els.objective.textContent=state.demoStarted?'北立面　·　多跨连续失稳':'在街面观察仓库正立面'
      marker()
      get('progress').textContent=state.demoStarted?'　'+Math.min(100,Math.floor(100*game.scene.userData.structure15.snapshot().collapse.progress))+'%':''
      els.tips.dataset.label='collapse'
      els.tips.textContent='E 启动　　N 复原　　WASD 环视走动　　Esc 暂停'
      return
    }
    if(state.front15){local.display(els,marker);papers.hud(els,marker,get('orders11'),foes);local.favors.display(marker,get('orders11'),papers.following);map28.draw(papers.following,marker);return}
    if(state.duty){duty.overlay(els,guide,marker);return}
    if(guide)marker(...guide)
    else if(h&&h.stalled&&!elsewhere()&&!heldAim&&h.flank)marker(h.flank.clone().add(new V(0,1.57,0)),'威胁')
    else if(h&&h.stalled&&!elsewhere()&&!alive.length&&!state.field&&state.next===list.length)marker(new V(h.x,1.21,h.z),'护送')
    else if(s==='rally'||s==='aid'){
      if(s==='aid'&&reachable(game,p))marker()
      else{
        const target=state.goal[2],v=wardGuide(p.pos,target)
        marker(v,v===target?s==='aid'?'阿满':'西北角':'过道')
      }
    }else if(!elsewhere()&&list&&!p.clip&&!p.reserve&&p.packs[state.floor]>0)marker(stations[state.floor],'补给')
    else if(!visible&&nearest&&!heldAim){
      if(state.floor===1)marker(aimAt(nearest,1.52),'街口')
      else if(indoorRaid(s))marker(aimAt(nearest,1.7),'西北角')
      else if(!crouching()){
        const lane=clamp(Math.round(nearest.pos.x/8)*8,-16,16);
        marker(new V(lane,1.56,.56),'射击口')
      }else marker()
    }else if(jobs[s]){
      if(distance(state.goal[2])<jobs[s].radius)marker()
      else marker(state.goal[2],jobs[s].label)
    }else if(s==='write'&&distance(desk)<2.1||s==='aid'&&distance(aid)<2)marker()
    else marker(state.goal[2],s==='supply'?'弹药箱':s==='aid'?'阿满':s==='write'?'南窗':'射击口')
    const helpful = state.passive&&!state.duty&&['write','arrive','sign','deliver','finale'].includes(s)?'按住右键 细看|E 互动|Esc 回望来路':s==='sortie'&&state.floor===1?'1 步枪|2 驳壳枪|V 出刀|B 格挡|Tab 楼层':state.stage==='west'?'金色标记　优先拦截携带炸药的敌兵':state.trip||state.visiting?'Tab 楼层|Shift 奔跑|E 互动':indoorRaid(s)?'V 出刀|B 格挡|2 驳壳枪':state.place==='roof'&&list?'T 报点|R 装弹|Tab 补给':heldAim?'':s==='supply'||s==='arrive'?'WASD 移动|空格 跳跃|E 互动':s==='post'||s==='east'?'Shift 奔跑|C 蹲伏|Esc 暂停':s==='first'&&state.elapsed<19?'按住右键 瞄准|左键 射击|R 换弹':s==='breach'&&state.elapsed<10?'注意穿卡其色军服的敌军':s==='second'&&state.elapsed<10?'G 投掷手榴弹':s==='roofeast'?'后退几步，绕过机枪阵地':s==='roofpost'||s==='roofhold'||s==='raiders'?'靠近缺口，向下观察街面':s==='turn'?'沿街道走到拐角，再向左转':''
    if(els.tips.dataset.label!==helpful||els.tips.textContent.includes('跳过')){
      els.tips.dataset.label=helpful
      els.tips.innerHTML=helpful.split('|').map(pair=>{
        const [key,label]=pair.split(' ')
        return label?'<span><kbd>'+key+'</kbd>'+label+'</span>':key
      }).join('')
    }
  }
  function tick(dt,wallTime,draw=true){
    if(state.done)return
    state.time+=dt;if(!elsewhere()||state.trip)state.elapsed+=dt;state.stats.seconds+=dt
    state.shellShake=Math.max(0,(state.shellShake||0)-dt)
    p.suppression*=Math.exp(-dt*5.71)
    const writing=state.stage==='sign'||state.stage==='deliver'||state.stage==='arrive'
    p.detail=mix(p.detail,writing&&state.hold>0?1:0,5,dt)
    if(state.place==='room'&&!state.visiting&&!state.passive&&!state.travel)effects.crossfire(dt,state,posSound)
    const flight=game.scene.userData.plane13
    sound.battle?.(dt,{stage:state.stage,place:state.disarmed24?'wardSilence24':state.place,night:state.night,floor:state.floor,airX:flight?.active?flight.x:null,airZ:flight?.active?flight.z:null,yaw:p.yaw,x:p.pos.x,z:p.pos.z,time:state.time,underFire:p.sinceHit<2.5})
    if(state.travel){
      actors(dt)
      if(state.time>=state.travel.start+.96){
        const dest=state.travel.to
        if(dest==='end'){state.done=true;callbacks.complete(state);return}
        if(state.travel.frontStats){
          const saved=state.travel.frontStats
          if(callbacks.prepare27?.(dest,saved,()=>reset(dest,saved,true)))return
          reset(dest,saved,true)
        }
        else reset(dest,history(),true)
      }
    }else if(state.intro){
      const a=clamp((state.time-3.5)/3.5,0,1)
      p.intro=1-a*a*(3-2*a)
      if(state.time>=7)state.intro=false
      game.view(p,state.time);actors(dt)
    }else if(state.stage==='dusk'){
      if(state.elapsed>=7.4){reset(3,history());state.cardUntil=0}
    }else{
      updatePlayer(dt);story(dt);if(!elsewhere()&&!state.done)actors(dt)
    }
    if(state.done)return
    if(state.front15)local.frame(draw)
    escort.place();display();game.render(dt,state.time,wallTime,draw)
  }
  return {reset,release,key,mouse,watch,look,tick,state,foes,friends,jobs,chooseLetter,players27}
}
