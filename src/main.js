import {frameTimes28} from './frametimes28.js'
import {still27} from './plates27.js'
import {frontsVoice22} from './ensemble24.js'
import {book23,experience23,commit23,finished23} from './witness23.js'
import {book19} from './collection19.js'
import {passage18,routes18,records18} from './passage18.js'
import {hub16,frontSaveKey} from './hub16.js'
import {prime12} from './prime12.js'
import {engine} from './engine.js'
import {createCampaign,chapters,streetSlot,demoSlot} from './campaign.js'
import {createAudio} from './audio.js'
import {preload} from './props.js'
import {displayType} from './title.js'
import {actions15,frontSlot15} from './salient15.js'
import {chapterMenu} from './chapters09.js'
import {stageChoice,coda} from './arc09.js'
const el=id=>document.getElementById(id),canvas=el('world')
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('sh37.'+key))??def}catch{return def}}
const write=(key,value)=>{try{localStorage.setItem('sh37.'+key,JSON.stringify(value))}catch{}}
const options={level:'normal',sense:34,aimSense:36,volume:75,quality:'steady',shake:35,typeStyle:'a',...read('settings',{})}
// Keep existing saves, video and audio preferences. Migrate the old very fast preset once.
if(options.mouseVersion!==3){
  options.sense=Math.min(options.sense,34);options.shake=Math.min(options.shake,35)
  options.mouseVersion=3
}
const sound=createAudio()
let journey,fronts,game,campaign,mode='home',prev='home',save=read('checkpoint',null),last=0,hadLock=false,free=false,manual=false
let recovering=false,arriving27=false,pauseOnArrival27=false
let metrics=false
const meter28=frameTimes28()
function error(e){
  console.error(e);el('err').hidden=false
  el('err').textContent='未能启动 3D 画面。请检查显卡驱动或尝试流畅画质。 '+(e.message||'')
}
function refresh(){
  el('continue').hidden=!save||!Number.isInteger(save.index)||!chapters[save.index]
  if(save)el('continue').textContent='仓库　·　'+chapters[save.index]
  const last=read('journey18','jiangqiao')
  if(campaign)el('journey18').textContent=last==='jiangqiao'&&!read(frontSaveKey('jiangqiao'),null)?'从江桥出发':'接续旅程　·　'+(records18[last]||records18.jiangqiao)[1].split('　').at(-1)
  el('continue').disabled=el('start').disabled
  if(campaign)el('start').textContent=el('continue').hidden?'坚守四行仓库':'重打四行仓库'
}
function show(screen){
  if(recovering&&screen==='play')return
  if((mode==='passage18'||mode==='frontDone')&&mode!==screen)sound.hush()
  if(screen==='fronts15')fronts?.()
  if(screen==='dead')el('fallen18').textContent=actions15[campaign.state.stage]?.name||'四行仓库'
  if(screen==='settings'||screen==='journal')prev=mode
  if(screen!=='play')commit23()
  if(screen==='home')experience23(false)
  mode=screen
  const playing=screen==='play'
  meter28.clear()
  el('main').hidden=playing
  el('main').className=screen==='pause'||screen==='dead'||screen==='settings'&&prev==='pause'?'combat':screen==='home'?'':'inner'
  document.querySelectorAll('.sheet').forEach(n=>n.hidden=n.id!==screen)
  el('hud').hidden=el('showtime').hidden=true
  if(!playing){
    el('stats').hidden=true
    campaign?.release();hadLock=false
    if(document.pointerLockElement)document.exitPointerLock()
    el('fade').style.opacity=0
    if(screen!=='dead')el('blood').style.opacity=0
    if(screen==='home')refresh()
    sound.mode(screen==='roll23'?'pause':screen==='dead'||screen==='pause'||screen==='settings'&&prev==='pause'?'pause':screen==='end'||screen==='letter'?'end':'menu')
  }else{
    sound.mode('game');free=false
    if(!manual)lock()
  }
}
let firstMove=true,locking=false
async function lock(){
  if(locking||document.pointerLockElement===canvas)return
  locking=true
  try{
    if(!canvas.requestPointerLock){free=true;return}
    try{await canvas.requestPointerLock({unadjustedMovement:true})}
    catch{
      if(mode==='play')await canvas.requestPointerLock()
    }
  }catch{free=true}finally{locking=false}
}
function pause(){
  if(arriving27){pauseOnArrival27=true;return}
  if(mode!=='play')return
  el('currentTitle19').textContent=actions15[campaign.state.stage]?.name||'四行仓库'
  el('current').textContent=campaign.state.goal[1]+'　／　'+(campaign.state.frontRun?.title||chapters[campaign.state.check])
  show('pause')
}
function load27(index,stats,proceed,travel=false){
  const id=stats?.campaign16?.id||Object.keys(actions15)[index-frontSlot15]
  const spec=actions15[id],ci=stats?.campaign16?.chapter||0,chapter=spec?.chapters[ci]
  if(manual||index<frontSlot15||!chapter)return false
  const resident=game.scene.userData.resident19?.frames.includes(chapter.zone)
  if(resident&&!campaign.players27.requires(chapter))return false
  const panel=el('arriving27'),next=()=>new Promise(ok=>requestAnimationFrame(ok))
  const labels=['准备街区','准备材质和光照','定位班组']
  function advance(n){
    el('progress27').style.setProperty('--p',['14%','51%','86%'][n])
    el('phase27').textContent=labels[n]
  }
  arriving27=true;pauseOnArrival27=false
  campaign.release();el('stats').hidden=true
  if(!travel)show('play')
  el('where27').textContent=spec.name+'　／　'+String(ci+1).padStart(2,'0')
  el('chapter27').textContent=chapter.name
  el('line27').textContent=chapter.opening
  el('journeyArt27').style.backgroundImage='url("'+still27(id,ci)+'")'
  panel.classList.toggle('travel27',travel)
  advance(0);panel.hidden=false
  const start=async()=>{
    await next();await next()
    try{
      if(!resident)await game.prepareDistrict27(chapter.zone,chapter.night,advance)
      advance(2)
      await campaign.players27.prepare(id,spec,chapter,next,portion=>{
        el('progress27').style.setProperty('--p',(86+Math.round(portion*13))+'%')
      })
    }catch(e){
      // If an asynchronous driver extension is lost, keep the synchronous
      // game path available after the normal context restoration.
      console.warn('街区预载未完成',e)
    }
    while(recovering)await next()
    try{
      proceed()
      last=performance.now();meter28.clear()
      arriving27=false;panel.hidden=true;firstMove=true
      if(pauseOnArrival27||document.hidden)pause()
    }catch(e){arriving27=false;panel.hidden=true;show('home');error(e)}
  }
  start()
  return true
}
function begin(index,stats){
  if(!campaign||recovering||arriving27)return
  experience23(true)
  function enter(){
    campaign.reset(index,stats)
    if(campaign.state.front15)write('journey18',campaign.state.stage)
    else if(index!==demoSlot&&index!==streetSlot)write('journey18','sihang')
    if(mode!=='play')show('play')
    last=performance.now()
  }
  if(!load27(index,stats,enter))enter()
}
function checkpoint(index,stats){save={index,stats};write('checkpoint',save)}
function retry(){begin(campaign.state.check,campaign.state.saved)}
function finish(state){
  finished23('sihang',state.choice)
  sound.hush()
  el('last').textContent='“'+stageChoice[state.choice-1]+'”'
  el('returnLetter').textContent=coda[state.choice-1]
  const {shots,hits,seconds}=campaign.state.stats
  el('results').textContent='坚守用时　'+Math.floor(seconds/60)+' 分 '+Math.floor(seconds%60)+' 秒　　射击　'+shots+' 发　　命中　'+hits+' 发'
  save=null;write('checkpoint',null)
  write('journey18','taierzhuang');show('end')
}
function controls(){
  el('quit').hidden=location.protocol!=='sihang:'
  el('quit').onclick=()=>window.close()
  for(const id of ['sense','aimSense','volume','voiceMix','quality','level','shake','brightness','captionSize','typeStyle']){
    const input=el(id)
    input.value=String(options[id]??100)
    input.oninput=()=>{
      options[id]=input.type==='range'?Number(input.value):input.value
      if(input.type==='range')input.nextElementSibling.value=options[id]+'%'
      if(input.type==='range')input.style.setProperty('--fill',100*(input.valueAsNumber-input.min)/(input.max-input.min)+'%')
      if(id==='captionSize')document.documentElement.style.setProperty('--caption-scale',options.captionSize/100)
      if(id==='typeStyle')document.documentElement.dataset.type=options.typeStyle
      if(id==='quality')game?.resize()
      if(id==='voiceMix')sound.voiceMix(options.voiceMix)
      if(id==='volume'){
        sound.volume(options.volume/100)
        el('music').querySelector('span').textContent=options.volume?'声音开启':'声音关闭'
        el('music').querySelector('svg').style.opacity=options.volume?1:.45
      }
      write('settings',options)
    }
    input.oninput()
  }
  el('resetLook').onclick=()=>{
    for(const [id,value] of [['sense',34],['aimSense',36],['shake',35]]){
      el(id).value=value;el(id).oninput()
    }
  }
  let volumeBefore=options.volume||75
  el('music').onclick=()=>{
    if(options.volume)volumeBefore=options.volume
    el('volume').value=options.volume?0:volumeBefore;el('volume').oninput()
  }
  el('full').onclick=async()=>{
    if(location.protocol==='sihang:')return
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{el('full').title='请用 F11 切换全屏'}
  }
  document.addEventListener('pointerdown',()=>sound.unlock(),{once:true,capture:true})
  document.addEventListener('keydown',()=>sound.unlock(),{once:true,capture:true})
  for(const btn of document.querySelectorAll('button'))btn.addEventListener('click',()=>{sound.play('ui');btn.blur()})
  for(const btn of document.querySelectorAll('[data-go]'))btn.onclick=()=>show(btn.dataset.go)
  for(const btn of document.querySelectorAll('.back'))btn.onclick=()=>show(prev)
  el('start').onclick=el('replay').onclick=()=>begin(6)
  el('sortie').onclick=()=>begin(streetSlot)
  fronts=hub16({begin,show,read,slot:frontSlot15,sound})
  journey=passage18({show,play:fronts.follow,read,saveKey:frontSaveKey,sound})
  journey.next('sihang')
  el('journey18').onclick=()=>journey.open(read('journey18','jiangqiao'),'home')
  el('collapse16').onclick=()=>begin(demoSlot)
  chapterMenu(show,begin)
  book19(show,()=>mode)
  book23({active:()=>mode,show,sound,state:()=>campaign?.state})
  window.addEventListener('pagehide',commit23)
  el('resume').onclick=()=>show('play')
  el('retry').onclick=el('revive').onclick=retry
  el('continue').onclick=()=>{if(save)begin(save.index,save.stats)}
  el('choice1').onclick=el('choice2').onclick=e=>{
    sound.hush();campaign.chooseLetter(e.currentTarget===el('choice2')?2:1)
    show('play');last=performance.now()
  }
  addEventListener('contextmenu',e=>e.preventDefault())
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement===canvas){hadLock=true;free=false;firstMove=true;if(mode!=='play')document.exitPointerLock()}
    else if(hadLock&&mode==='play')pause()
  })
  document.addEventListener('pointerlockerror',()=>{free=true})
  addEventListener('blur',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!e.repeat){
      if(mode==='play')pause()
      else if(mode==='passage18')el('back18').click()
      else if(mode==='fronts15'||mode==='frontDone')show('home')
      else if(mode==='settings'||mode==='journal')show(prev)
      return
    }
    if(mode==='play'){
      if(arriving27){e.preventDefault();return}
      if(e.code==='F3'&&!e.repeat){e.preventDefault();metrics=!metrics;el('stats').hidden=true;meter28.clear();return}
      if(!e.metaKey&&!/^F\d+$/.test(e.code))e.preventDefault()
      campaign.key(e.code,true)
    }else if(e.code==='Enter'&&!e.repeat&&document.activeElement===document.body){
      if(mode==='dead')retry()
      else if(mode==='pause')show('play')
      else if(mode==='home'&&campaign&&!el('start').disabled)el('journey18').click()
      else if(mode==='passage18')el('enter18').click()
      else if(mode==='frontDone'&&!el('next17').hidden)el('next17').click()
      else if(mode==='end')el('depart18').click()
    }
  })
  addEventListener('keyup',e=>{if(campaign)campaign.key(e.code,false)})
  canvas.addEventListener('mousedown',e=>{
    if(mode!=='play'||arriving27)return
    if(!hadLock&&!manual)lock()
    campaign.mouse(e.button,true)
  })
  addEventListener('mouseup',e=>{if(mode==='play')campaign.mouse(e.button,false)})
  addEventListener('mousemove',e=>{
    if(mode!=='play'||arriving27||!(hadLock||free||manual))return
    if(hadLock&&firstMove){
      firstMove=false
      if(Math.abs(e.movementX)>160||Math.abs(e.movementY)>160)return
    }
    campaign.look(e.movementX,e.movementY)
  })
}
function frame(now){
  const elapsed=(now-last)/1000;last=now
  if(!recovering&&!manual&&!arriving27&&mode==='play'){
    try{
      campaign.tick(Math.min(.0667,Math.max(.001,elapsed)),elapsed)
      if(metrics&&mode==='play'){
        const sample=meter28.record(performance.now())
        if(sample)meter28.show(sample,game,canvas,options.quality,el('stats'))
      }
    }
    catch(e){pause();error(e)}
  }
  requestAnimationFrame(frame)
}
// Never advance a live defence with a lost GL context. Three rebuilds
// its renderer first. Re-prime the current view with a zero time step,
// keeping soldiers, damage, input state and the same checkpoint intact.
function guardGraphics(){
  const menu=el('main'),status=el('err')
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(mode==='play')pause()
    recovering=true
    for(const sheet of menu.querySelectorAll('.sheet'))sheet.inert=true
    status.textContent='正在恢复显卡画面，战役已暂停。'
    status.hidden=false
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!recovering)return
    try{
      game.renderer.info.autoReset=false
      game.renderer.shadowMap.autoUpdate=false
      game.resize()
      if(campaign.state.stage){
        game.render(0,campaign.state.time,0)
        game.render(0,campaign.state.time,0)
      }
      status.hidden=true
    }catch(e){error(e)}
    finally{
      last=performance.now();recovering=false
      for(const sheet of menu.querySelectorAll('.sheet'))sheet.inert=false
    }
  })
}
displayType();refresh();controls();sound.mode('menu')
setTimeout(async()=>{
  try{
    if(location.protocol==='sihang:')sound.unlock()
    await Promise.all([preload(),document.fonts.ready])
    game=engine(canvas,options)
    campaign=createCampaign(game,sound,options,{prepare27:(index,st,go)=>load27(index,st,go,true),save:checkpoint,saveFront:(k,value)=>write(frontSaveKey(k),value),dead:()=>show('dead'),complete:finish,
      local:(spec,stats)=>{
        el('frontWon').textContent=spec.title
        const tail=frontsVoice22[campaign.state.stage]?.end?.text
        el('frontCoda').textContent=spec.end
        el('spoken22').textContent=tail?'“'+tail+'”':''
        el('spoken22').hidden=!tail
        el('frontCount').textContent='行动完成　·　用时 '+Math.floor(stats.seconds/60)+' 分 '+Math.floor(stats.seconds%60)+' 秒　　命中 '+stats.hits+' 次'
        const id=campaign.state.stage
        finished23(id,campaign.state.frontRun?.choice)
        write('journey18',routes18[routes18.indexOf(id)+1]||routes18[0])
        journey.next(id)
        sound.hush();show('frontDone')
        sound.speak(id,'end',0,0,{zone:'letter',narrator:true})
      },letter:()=>show('letter')})
    guardGraphics()
    if(!__QA__){
      el('start').textContent='准备场景'
      await prime12(game,campaign,stage=>{el('start').textContent=stage})
    }
    if(__QA__)window.qa={prime:()=>prime12(game,campaign),game,campaign,begin,pause,show,options,sound,get mode(){return mode},set manual(v){manual=v},step(t,draw=true){for(let i=0;i<Math.round(t*60)&&mode==='play';i++)campaign.tick(1/60,1/60,false);if(draw)game.render(0,campaign.state.time,0)}}
    el('journey18').disabled=el('collapse16').disabled=el('selectFront').disabled=el('sortie').disabled=el('start').disabled=false;refresh()
    requestAnimationFrame(frame)
  }catch(e){error(e)}
},60)
