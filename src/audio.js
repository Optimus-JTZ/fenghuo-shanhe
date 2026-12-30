import {soundscape} from './soundscape08.js'
// Offline Web Audio mixer. All cues come from the embedded Sound
// recordings. Timing uses the audio clock rather than frame or wall timers.
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const between = (a, b) => a + Math.random() * (b - a)

import {voiceBank} from './lines10.js'
import {frontsVoice22} from './ensemble24.js'
import {squad23} from './lines23.js'
import {actingLines19} from './lines19.js'
for(const role of Object.keys(actingLines19))Object.assign(voiceBank[role],actingLines19[role],squad23[role])
import {createVoiceSpace} from './voiceSpace10.js'
export function createAudio() {
  let ctx, master, fx, musicBus, compressor, ready, field, voiceRoom, vocalBus, voiceVolume=1
  let state = 'menu', level = .8, currentLoop, leftStep = false
  const samples = Object.create(null)
  const active = new Set()
  const pending = []
  const preparing22=new Map()
  let responses25=null
  const preloadField25=()=>{
    if(!ctx||samples.answers25)return
    if(!responses25)responses25=load('answers25').finally(()=>{responses25=null})
    return responses25
  }
  const narrators22=[]
  const prefetch22=id=>{
    if(frontsVoice22[id]?.onsite25)preloadField25()
    const track=frontsVoice22[id]?.memo?.track
    if(!track||!ctx||samples[track])return
    if(!preparing22.has(track))preparing22.set(track,load(track).then(()=>{
      preparing22.delete(track)
      if(!samples[track])return
      narrators22.push(track)
      while(narrators22.length>2)delete samples[narrators22.shift()]
    }))
    return preparing22.get(track)
  }
  let talking = null, requestID=0,report=0
  // Measure the dry recording, upstream of explosions and master volume.
  // Keeping the envelope on the Web Audio clock lets pauses and resumed lines
  // start on their current syllable, independent of the render frame rate.
  const speechCurves=new WeakMap()
  function envelope(buffer){
    if(speechCurves.has(buffer))return speechCurves.get(buffer)
    const samples=buffer.getChannelData(0)
    const curve=new Float32Array(Math.ceil(buffer.duration*60)+1)
    // Estimate lip rounding and opening from low, mid and upper speech-band energy.
    // Do this once per recording and use the dry sample clock for both characters.
    curve.round=new Float32Array(curve.length)
    curve.open=new Float32Array(curve.length)
    const coefficients=[330,820,1850].map(hz=>1-Math.exp(-2*Math.PI*hz/buffer.sampleRate))
    for(let i=0;i<curve.length;i++){
      const start=Math.floor(i*buffer.sampleRate/60),end=Math.min(samples.length,start+Math.floor(buffer.sampleRate*.027))
      let energy=0
      for(let j=start;j<end;j+=3)energy+=samples[j]*samples[j]
      const rms=Math.sqrt(3*energy/Math.max(1,end-start))
      const v=clamp((Math.sqrt(rms)-.055)*2.95,0,1)
      const last=curve[i-1]||0
      curve[i]=last+(v-last)*(v>last?.62:.31)
      let a=0,b=0,c=0,lower=0,middle=0,high=0
      for(let j=start;j<end;j++){
        const x=samples[j]
        a+=(x-a)*coefficients[0];b+=(x-b)*coefficients[1];c+=(x-c)*coefficients[2]
        lower+=a*a;middle+=(b-a)*(b-a);high+=(x-c)*(x-c)
      }
      const sum=lower+middle+high+.000001
      const round=clamp(1.55*lower/sum-.63*high/sum-.55,0,1)
      const open=clamp(4.6*middle/sum+.66*high/sum-.04,0,1)
      curve.round[i]=.44*(curve.round[i-1]||0)+.56*round
      curve.open[i]=.37*(curve.open[i-1]||0)+.63*open
    }
    speechCurves.set(buffer,curve)
    return curve
  }
  function voiceLevel(){
    if(!ctx||!level)return undefined
    if(!talking?.curve)return 0
    const t=(ctx.currentTime-talking.offset+.015)*60
    const i=Math.floor(t),u=t-i
    return (talking.curve[i]||0)*(1-u)+(talking.curve[i+1]||0)*u
  }
  function articulation(){
    if(!talking?.curve||!ctx||!level)return
    const i=Math.max(0,Math.floor((ctx.currentTime-talking.offset+.025)*60))
    return {round:talking.curve.round[i]||0,open:talking.curve.open[i]||0}
  }
  function hush() {
    requestID++
    voiceRoom?.reset()
    if(!talking)return
    const {voice,gain}=talking
    talking=null
    field.duck(false);fade(musicBus.gain,1,.32)
    fade(gain.gain,0,.022)
    voice.stop(ctx.currentTime+.026)
  }
  function voiceMix(amount){
    voiceVolume=clamp(amount/100,0,1.35)
    if(vocalBus)fade(vocalBus.gain,voiceVolume,.035)
  }
  function listener(loc){
    if(talking&&voiceRoom)voiceRoom.set(loc)
  }
  function speak(who,index,pan=0,elapsed=0,location){
    const personal=frontsVoice22[who],line=(personal||voiceBank[who])?.[index]
    if(!line||!ctx||!ready||location?.archive23&&(!level||!voiceVolume)){
      location?.finish23?.();return
    }
    const {at:start,duration,track,shout}=line
    const id=++requestID
    const requested=ctx.currentTime
    const bank=line.live25?Promise.all([ready,preloadField25()]):personal?Promise.all([ready,prefetch22(who)]):ready
    bank.then(()=>{
      if(id!==requestID)return
      if(!samples[track]){location?.finish23?.();return}
      const offset=Math.max(0,elapsed+(location?.archive23||index==='memo'||index==='end'?0:ctx.currentTime-requested))
      if(offset>=duration-.01){location?.finish23?.();return}
      const time=ctx.currentTime,d=duration-offset
      if(talking){
        // Cross-fade only the tail of an urgent interruption. Never leave
        // a second untracked voice playing through a checkpoint or pause.
        fade(talking.gain.gain,0,.018)
        talking.voice.stop(time+.022)
      }
      const voice=ctx.createBufferSource(),gain=gainNode(0,voiceRoom.input)
      voiceRoom.set(location||{distance:1.55,pan,zone:state==='game'?'room':'letter',shout},true)
      voice.buffer=samples[track];voice.connect(gain)
      const amp=line.live25?shout?1.247:1.139:personal?shout?1.21:1.34:shout?1.22:1.237
      gain.gain.linearRampToValueAtTime(amp,time+Math.min(d*.25,.006))
      gain.gain.setValueAtTime(amp,time+Math.max(.006,d-.032))
      gain.gain.linearRampToValueAtTime(0,time+d)
      const curve=personal?null:envelope(voice.buffer)
      voice.start(time,start+offset,d)
      talking={voice,gain,curve,offset:time-start-offset}
      field.duck(true,shout);fade(musicBus.gain,.35,.08)
      voice.onended=()=>{
        if(talking?.voice===voice){
          talking=null;field.duck(false);fade(musicBus.gain,1,.39)
        }
        voice.disconnect();gain.disconnect()
        if(requestID===id)location?.finish23?.()
      }
    })
  }

  function gainNode(value, destination) {
    const node = ctx.createGain()
    node.gain.value = value
    node.connect(destination)
    return node
  }

  function fade(param, value, seconds) {
    const now = ctx.currentTime
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now)
    else {
      const initial = param.value
      param.cancelScheduledValues(now)
      param.setValueAtTime(initial, now)
    }
    param.linearRampToValueAtTime(value, now + seconds)
  }

  let street22=''
  function updateLoop() {
    const music = state === 'menu' || state === 'end'
    const key = music ? 'theme' : street22 ? 'effects22' : 'room'
    const target = state === 'pause' ? 0 : music ? .74 : street22==='winter'?.784:street22==='rain'?.658:.96
    if (currentLoop?.key === key&&currentLoop.where===street22) {
      fade(currentLoop.gain.gain, target, .4)
      return
    }
    if (currentLoop) {
      fade(currentLoop.gain.gain, 0, .14)
      currentLoop.source.stop(ctx.currentTime + .15)
      currentLoop = null
    }
    if (!samples[key]) return
    const source = ctx.createBufferSource()
    source.buffer = samples[key]
    source.loop = true
    if(!music){
      const bounds=street22==='winter'?[9,29]:street22==='rain'?[30,41]:[6.93,32.26]
      source.loopStart=bounds[0];source.loopEnd=bounds[1]
    }
    const gain = gainNode(0, music?musicBus:field.ambience)
    source.connect(gain)
    source.onended = () => { source.disconnect(); gain.disconnect() }
    source.start(ctx.currentTime, music?(state==='end'?16.7:0):source.loopStart)
    currentLoop = { key, source, gain,where:street22 }
    fade(gain.gain, target, music ? 1.55 : .72)
  }

  function mode(next) {
    if (next === state) return
    if(next!=='game')hush()
    state = next
    if (!ctx) return
    updateLoop()
    field.state(state==='game',state==='menu'||state==='end')
    if(state!=='game')clearEffects()
  }
  function clearEffects(){
    for(const voice of active){
      if(voice.ui)continue
      fade(voice.gain.gain,0,.024)
      voice.source.stop(ctx.currentTime+.032)
    }
    pending.length=0
  }
  function battle(dt,position){
    const key=position.place==='handover22'?'winter':position.stage==='changsha'?'rain':''
    if(street22!==key){street22=key;if(ctx&&state==='game')updateLoop()}
    field?.frame(dt,position,play,clearEffects)
  }

  function volume(v) {
    if (!Number.isFinite(v)) return
    level = clamp(v, 0, 1)
    if (master) fade(master.gain, level, .06)
  }

  async function load(key) {
    const data = window.SOUNDS?.[key]
    if (!data) return
    try {
      const response = await fetch(data)
      samples[key] = await ctx.decodeAudioData(await response.arrayBuffer())
      if (key === 'action') {
        for (const item of pending.splice(0)) {
          if (ctx.currentTime - item.time < .24) play(item.name, item.pan, item.gain)
        }
      } else if(key!=='answers25'&&!/^teller2[24]_/.test(key))updateLoop()
    } catch (err) {
      console.warn('音轨加载失败', key, err)
    }
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    if (!ctx) {
      ctx = new Audio({ latencyHint: 'interactive' })
      master = gainNode(level, ctx.destination)
      compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -10
      compressor.knee.value = 10
      compressor.ratio.value = 8
      compressor.attack.value = .003
      compressor.release.value = .17
      compressor.connect(master)
      musicBus=gainNode(1,compressor)
      vocalBus=gainNode(voiceVolume,compressor)
      voiceRoom=createVoiceSpace(ctx,vocalBus)
      field=soundscape(ctx,compressor,samples)
      fx=field.direct
      field.state(state==='game',false)
      ready = Promise.all(['action','room','theme','city08','impact08','events09','zhou10','man10','actors19','action10','air13','effects22','company23'].map(load))
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
    return ready
  }

  function play(name, pan = 0, gain = 1) {
    if (!ctx || level === 0 || gain <= 0 || !Number.isFinite(gain)) return
    if(state!=='game'&&name!=='ui')return
    if (!samples.action) {
      if (pending.length < 6 && !samples.room) pending.push({ name, pan, gain, time: ctx.currentTime })
      return
    }
    if (active.size > 60 && name !== 'shot' && name !== 'reload') return
    const now = ctx.currentTime
    const pos = clamp(Number.isFinite(pan) ? pan : 0, -1, 1)
    const ui = name === 'ui'

    // dur is measured in the recording, delay in real seconds. A short
    // envelope on every cut keeps asynchronous samples free of edge clicks.
    function cue(start, dur, amount, rate = 1, delay = 0, options = {}) {
      const buffer=samples[options.key||'action']
      if(!buffer||start>=buffer.duration)return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = rate
      const t = now + delay, length = dur / rate
      const node = gainNode(0, ui ? compressor : options.ambient ? field.noise : fx)
      let send
      if(!ui&&options.wet!==0){
        send=gainNode(options.wet??.38,field.wallSend)
        node.connect(send)
      }
      const end = t + length
      const peak = amount * Math.min(gain, 2)
      const attack = Math.min(options.attack ?? .002, length * .4)
      const tail = Math.min(options.tail ?? .033, length * .55)
      node.gain.setValueAtTime(0, t)
      node.gain.linearRampToValueAtTime(peak, t + attack)
      node.gain.setValueAtTime(peak, end - tail)
      node.gain.linearRampToValueAtTime(0, end)
      const panner = ctx.createStereoPanner()
      panner.pan.setValueAtTime(clamp(options.pan ?? pos, -1, 1), t)
      if (options.to != null) panner.pan.linearRampToValueAtTime(clamp(options.to, -1, 1), end)
      panner.connect(node)
      let filter
      if (options.cut) {
        filter = ctx.createBiquadFilter()
        filter.type = options.type || 'lowpass'
        filter.frequency.setValueAtTime(options.cut, t)
        if (options.sweep) filter.frequency.exponentialRampToValueAtTime(options.sweep, end)
        filter.Q.value = options.q ?? .45
        source.connect(filter)
        filter.connect(panner)
      } else source.connect(panner)
      const voice = { source, gain: node, ui }
      active.add(voice)
      source.onended = () => {
        source.disconnect()
        filter?.disconnect()
        panner.disconnect()
        send?.disconnect()
        node.disconnect()
        active.delete(voice)
      }
      source.start(t, start)
      source.stop(end + .002)
    }

    const gun = Math.random() < .5 ? .079 : 3.878
    const fresh=!!samples.impact08
    const metal=(at,dur,amt,rate,delay,extra={})=>cue(at,dur,amt,rate,delay,{key:'impact08',...extra})
    switch (name) {
      case 'bell22':
        cue(.278,1.213,.836,1.12,0,{key:'effects22',wet:.22,tail:.41})
        break
      case 'spool22':
        cue(Math.random()>.5?2.879:3.485,.476,.86,between(.912,1.106),0,{key:'effects22',wet:.08,tail:.072})
        break
      case 'splice22':
        cue(6.626,.981,.663,.971,0,{key:'effects22',wet:.131,tail:.18})
        break
      case 'leaf22':
        cue(4.79,.835,.89,1.157,0,{key:'events09',wet:.092,tail:.114})
        cue(4.419,.292,.47,.713,.491,{key:'effects22',wet:.086,tail:.165})
        break
      case 'telephone':
        cue(.005,4.32,.57,.98,0,{key:'events09',tail:.27,wet:.61})
        break
      case 'scratch23':
        cue(5.06,1.12,.813,.94,0,{key:'events09',attack:.026,tail:.106,wet:.096})
        break
      case 'pencil':
        cue(4.68,2.18,.97,1.08,0,{key:'events09',tail:.2,wet:.15})
        break
      case 'rope':
        cue(8.68,4.13,.83,.83,0,{key:'events09',wet:.15,tail:.23})
        break
      case 'cheer':
        cue(13.64,8.24,.75,.96,0,{key:'events09',ambient:true,attack:.52,tail:1.17,cut:3900,wet:.72})
        break
      case 'sand':
        cue(22.25,4.62,.94,1.07,0,{key:'events09',tail:.34,wet:.32})
        break
      case 'flyBy':
        // The closest pass on the source reel is at 7.25 s. Enter at 2.75
        // so the Doppler peak coincides with the plane's lowest point.
        cue(2.75,9.47,1.34,1,0,{key:'air13',pan:pos*.92,to:-pos*.91,wet:.29,attack:.33,tail:.75,cut:12400})
        break
      case 'diveFire':
        cue(22.47,1.19,6.2,between(1.09,1.24),0,{key:'air13',wet:.42,pan:pos,to:pos*.57})
        for(let j=0;j<6;j++)metal(field.nextShot(),.192,.53,between(1.06,1.32),.068*j,{wet:.38,cut:7420})
        break
      case 'coverFire':
        cue(25.44,1.03,5.88,.92,0,{key:'air13',wet:.42,tail:.13})
        for(let j=0;j<4;j++)metal(field.nextShot(),.237,.59,between(.88,1.11),.096*j,{wet:.52,cut:5100})
        break
      case '_district':
        field.district(cue)
        break
      case 'swish':
        metal(4.91,.161,.48,1.22,.035,{type:'bandpass',cut:2350,wet:.1})
        cue(7.77,.153,.81,.78,.012,{cut:1750})
        break
      case 'clash':
        metal(8.12,.484,1.6,1.31,.004,{wet:.56})
        cue(7.875,.24,1.14,.91,.012,{cut:6150})
        break
      case 'pistol':
        metal(field.nextShot(),.312,.96,1.25,.001,{cut:8000,wet:.79})
        cue(.078,.61,.92,1.32,0,{cut:7600,wet:.56})
        cue(7.788,.155,.76,1.31,.048,{wet:.23})
        break
      case 'shot': {
        // Keep the attack, indoor pressure wave and returning street echo
        // separate. Bolt work is dispatched against simulation time.
        const open=field.info().near
        const blast=[.207,3.404,6.662][report++%3]
        cue(blast,1.06,1.19,between(.875,.969),0,{key:'action10',wet:.82,tail:.43})
        metal(field.nextShot(),.54,.51,between(.97,1.022),.005,{wet:.63,tail:.19})
        cue(gun,1.48,.92,between(.795,.88),.019,{cut:2950+4100*open,wet:.92,tail:.48})
        cue(11.513,.354,.71,.877,.013,{cut:225,tail:.21,wet:.3})
        cue(blast,.68,.31+.15*open,.80,.133,{key:'action10',pan:-.32,cut:1610,wet:.59,tail:.28})
        break
      }
      case 'liftBolt':
        cue(10.031,.371,2.25,.89,0,{key:'action10',wet:.26})
        cue(7.771,.145,.84,.885,.014,{cut:4650,wet:.21})
        break
      case 'drawBolt':
        metal(7.436,.279,1.17,.79,0,{wet:.21})
        break
      case 'pluck':
        cue(11.262,.234,1.16,1.09,0,{key:'action10',wet:.23})
        break
      case 'case':
        cue(15.194,.66,1.95,between(.91,1.05),0,{key:'action10',wet:.68,tail:.21})
        cue(16.93,.191,1.43,1.25,.098,{key:'action10',wet:.56})
        break
      case 'runBolt':
        cue(12.29,.284,1.6,1.21,0,{key:'action10',wet:.18})
        metal(8.229,.187,.68,.924,.025,{wet:.35})
        break
      case 'lockBolt':
        cue(12.549,.321,1.9,.844,0,{key:'action10',wet:.32})
        cue(7.798,.162,.76,.696,0,{wet:.24,tail:.054})
        break
      case 'empty':
        cue(7.765,.087,.61,1.42,0,{cut:5570})
        break
      case 'grabClip':
        cue(20.22,.5,2.48,1.098,0,{key:'action10',wet:.12})
        break
      case 'stripper':
        cue(17.083,.36,1.36,.92,0,{key:'action10',wet:.31})
        break
      case 'thumb':
        cue(7.798,.084,.78,between(.87,1.13),0,{wet:.19})
        break
      case 'fling':
        metal(7.422,.31,.72,1.13,0,{pan:.43,wet:.28})
        break
      case 'takeoff':
        cue(20.18,.53,2.31,.83,0,{key:'action10',wet:.18})
        cue(7.761,.124,.57,.73,.009,{cut:1350})
        break
      case 'land':
        cue(19.024,.74,1.76,.924,0,{key:'action10',wet:.69})
        cue(7.746,.26,.86,.707,.055,{cut:2500,wet:.18})
        cue(11.505,.266,.29,.92,.026,{cut:245,tail:.1})
        break
      case 'rifleDrop':
        metal(13.19,.194,.66,between(.8,.96),0,{cut:4300,wet:.51})
        cue(7.86,.163,.61,.78,.069,{cut:3350,wet:.37})
        metal(7.42,.147,.28,1.03,.161,{cut:2750,wet:.24})
        break
      case 'bodyFall':
        cue(19.041,.447,.96,between(.59,.74),0,{key:'action10',cut:1320,wet:.4})
        cue(11.52,.191,.72,.873,.006,{cut:214,wet:.24})
        cue(7.754,.36,.54,.58,.08,{cut:1040,tail:.15})
        break
      case 'helm':
        cue(17.143,.28,1.18,.8,.055,{key:'action10',wet:.48})
        cue(7.856,.116,.75,1.07,.052,{cut:5300,wet:.41})
        metal(13.241,.198,.82,.78,.044,{cut:2350,wet:.22})
        break
      case 'ally':
        metal(field.nextShot(),.34,.4,between(.91,1.08),.013,{cut:7300,wet:.9})
        cue(.078, 1.26, .59, between(.91,1.06), 0, { cut: 6200, wet:.79 })
        cue(7.877, .215, .28, .96, .54)
        break
      case 'enemy': {
        const distance=clamp((gain-.22)*1.8,0,1)
        metal(field.nextShot(),.42,.38+.21*distance,between(.89,1.08),.006,{cut:2400+6750*distance,wet:.82})
        cue(3.877,1.24,.62,between(.91,1.19),.008,{cut:1660+5400*distance,wet:.7})
        cue(.151,.62,.27,.71,.093,{cut:1150,pan:-pos*.72,attack:.036,wet:.12})
        break
      }
      case 'splinters':
        metal(13.192,.63,1.14,.78,0,{wet:.84})
        metal(15.69,1.32,1.08,.85,.233,{wet:.67})
        cue(7.802,.31,.41,.68,0,{cut:3800,tail:.14})
        for(let k=0;k<4;k++)cue(9.065,.248,.31-.05*k,between(.52,1.18),.068+.126*k,{pan:clamp(pos+between(-.17,.17),-1,1),tail:.1})
        break
      case 'collapse':
        // Stagger the low rumble, cracking timber and smaller falling stones.
        cue(11.68,2.27,.87,.64,.11,{cut:880,tail:.66,wet:.91})
        metal(15.688,2.25,1.46,between(.69,.81),.19,{cut:4350,tail:.28,wet:.94})
        metal(10.19,1.44,1.2,.684,.98,{pan:-pos*.24,wet:.86})
        for(let k=0;k<6;k++){
          const a=k/10
          cue(k%2?9.055:7.814, k%2?.31:.21, .45*(1-.63*a),
            between(.43,.74)+a*.45,.19+1.72*a+between(0,.13),{
              cut:1570+1840*a,pan:clamp(pos+between(-.14,.14),-1,1),tail:.125})
        }
        break
      case 'boom':
        cue(11.484, 4.36, 1.78, between(.8,1.06), 0, { tail: .63 })
        cue(gun, .89, .47, .61, .047, { cut: 1450, tail: .3 })
        break
      case 'step': {
        leftStep = !leftStep
        const foot = pos + (leftStep ? -.08 : .08)
        cue(11.513, .156, .52, between(1.28,1.51), 0, { cut: 510, pan: foot, tail: .064 })
        cue(7.754, .111, .96, between(.6,.79), .015, { cut: 3200, pan: foot, tail: .068 })
        cue(.213, .13, .18, between(.74,1.2), .042, {
          type: 'highpass', cut: 1750, attack: .021, pan: foot, tail: .077
        })
        break
      }
      case 'whiz': {
        const side = Math.abs(pos) < .16 ? (Math.random() < .5 ? -.87 : .87) : pos
        field.suppress(.17)
        metal(4.857,.21,.59,1.51,0,{type:'highpass',cut:1840,pan:-side,to:side,wet:.09})
        cue(.117, .169, 1.01, 1.28, 0, {
          type: 'bandpass', cut: 9200, sweep: 2450, q: 1.8, pan: -side, to: side, attack: .023, tail: .072
        })
        cue(7.889, .134, .36, 1.95, .029, { type: 'highpass', cut: 3800, pan: side })
        break
      }
      case 'hit':
        field.suppress(.25)
        cue(11.513, .49, 1.46, 1.11, 0, { cut: 410, tail: .21 })
        cue(7.879, .217, .62, .61, 0, { cut: 1700 })
        break
      case 'strike':
        cue(11.509,.218,1.02,1.18,.056,{cut:580,tail:.067,wet:.13})
        metal(13.235,.201,.96,.764,.037,{cut:1700,wet:.18})
        break
      case 'glass19':
        // Separate the snap from the late, much quieter pieces on the sill.
        metal(8.123,.197,.71,between(1.64,1.9),0,{type:'highpass',cut:1650,wet:.35})
        for(let i=0;i<5;i++)cue(7.842,.128,.48-i*.067,between(1.43,2.43),.036+.064*i+between(0,.031),{
          type:'highpass',cut:1970,pan:clamp(pos+between(-.18,.18),-1,1),tail:.066,wet:.32})
        break
      case 'timber':
        metal(13.18,.62,1.47,between(.79,1.08),0,{wet:.69})
        cue(7.878,.147,.36,.68,.017,{cut:1300})
        break
      case 'steelHit':
        cue(7.878,.227,.76,between(.97,1.23),0,{type:'highpass',cut:1150,wet:1.06})
        metal(8.12,.392,.89,1.21,.018,{pan:pos*.68,wet:.91})
        break
      case 'impact':
        metal(10.078,1.36,.58,between(.81,1.03),.018,{cut:6970,wet:.61,tail:.32})
        cue(7.878,.157,.38,between(.56,.86),0,{cut:3500})
        cue(9.084,.34,.31,between(.6,.96),.038,{cut:3600,tail:.16})
        break
      case 'use':
        cue(7.742, .331, .55, 1.28)
        cue(9.098, .29, .32, 1.13, .214)
        break
      case 'ui':
        cue(7.87, .139, .31, 1.38, 0, { cut: 2450 })
        break
      case 'heart':
        cue(11.513, .172, 1.76, .87, 0, { cut: 112, tail: .106 })
        cue(11.513, .144, 1.36, 1.1, .198, { cut: 136, tail: .069 })
        break
    }
  }
  const mixer={get audible23(){return level>0&&voiceVolume>0},prefetch22,unlock,volume,voiceMix,listener,mode,play,speak,hush,voiceLevel,articulation,battle}
  if(typeof __QA__!=='undefined'&&__QA__)mixer.bus=()=>({ctx,master,summary:field.info(),samples:Object.keys(samples),active:active.size})
  // Deterministic sampling for frame-by-frame character checks, removed in the player build.
  if(typeof __QA__!=='undefined'&&__QA__)mixer.sampleVoice=(name,t)=>{
    const curve=envelope(samples[name])
    const frame=Math.max(0,Math.floor((t+.015)*60))
    return {gain:curve[frame]||0,round:curve.round[frame]||0,open:curve.open[frame]||0}
  }
  return mixer
}
