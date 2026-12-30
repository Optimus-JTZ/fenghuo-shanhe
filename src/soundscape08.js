// Directional street bed, early wall returns and an occluded diffuse tail.
// Each return processes an existing game recording. There is no oscillator,
// downloaded IR or microphone input, and none of this bus carries dialogue.
const clip=(x,a,b)=>Math.max(a,Math.min(b,x))
export function soundscape(ctx,dst,samples){
  const nodes=[]
  const gain=(level=1)=>{
    const n=ctx.createGain();n.gain.value=level;return n
  }
  const lowpass=hz=>{
    const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;f.Q.value=.53;return f
  }
  const ramp=(param,value,tau=.09)=>{
    if(!Number.isFinite(value))return
    const now=ctx.currentTime
    param.cancelScheduledValues(now)
    param.setTargetAtTime(value,now,tau)
  }
  const direct=gain(),fxGate=gain(0),wallSend=gain(.84),wallOut=gain(.32)
  const air=lowpass(14800),stone=lowpass(4300),street=lowpass(7400)
  const voices=gain(),noise=gain(),ambience=gain(.6),bedLevel=gain(0),bedPan=ctx.createStereoPanner()
  ambience.connect(noise)
  bedLevel.connect(street);street.connect(bedPan);bedPan.connect(noise)
  noise.connect(fxGate)
  direct.connect(air);air.connect(voices)
  wallSend.connect(stone);wallOut.connect(voices)
  voices.connect(fxGate);fxGate.connect(dst)
  // Sound from the two side walls reaches the player at unequal times.
  // A much shorter overhead return keeps the bolt close to the ear.
  function reflection(delay,pan,volume,feedback){
    const tap=ctx.createDelay(.35),p=ctx.createStereoPanner(),a=gain(volume)
    tap.delayTime.value=delay;p.pan.value=pan
    stone.connect(tap);tap.connect(p);p.connect(a);a.connect(wallOut)
    const tail=lowpass(2400),decay=gain(feedback)
    tap.connect(tail);tail.connect(decay);decay.connect(tap)
    const item={tap,p,a,tail,decay}
    nodes.push(item)
    return item
  }
  function chamber(){
    // Empty delay lines as well as source nodes on retry, so an old
    // avalanche cannot ring through the beginning of a new checkpoint.
    for(const n of nodes){
      stone.disconnect(n.tap)
      for(const a of [n.tap,n.p,n.a,n.tail,n.decay])a.disconnect()
    }
    nodes.length=0
    reflection(.014,-.16,.51,.146)
    reflection(.059,-.68,.47,.28)
    reflection(.072,.68,.47,.31)
    reflection(.121,.24,.31,.37)
  }
  chamber()
  let running=false,bed=null,clipOffset=3.8,before=-1,lastStage='',spoken=false
  let next=0,phase=0,suppressedUntil=-1,lastTime=-1,shotIndex=0
  const summary={near:0,far:0,pan:0,tone:0,count:0}
  function startBed(){
    const buffer=samples.city08
    if(!buffer||bed||!running)return
    const source=ctx.createBufferSource()
    source.buffer=buffer;source.loop=true
    source.loopStart=1.86;source.loopEnd=35.45
    source.connect(bedLevel)
    source.start(ctx.currentTime,clipOffset)
    bed={source,when:ctx.currentTime}
  }
  function stopBed(reset){
    if(bed){
      const {source,when}=bed
      clipOffset=1.86+(clipOffset-1.86+ctx.currentTime-when)%(35.45-1.86)
      source.onended=()=>source.disconnect();source.stop(ctx.currentTime+.055)
      bed=null
    }
    if(reset){clipOffset=3.8;phase=0;shotIndex=0}
  }
  function state(game,reset){
    running=game
    if(game){chamber();startBed();ramp(fxGate.gain,1,.041)}
    else{
      ramp(fxGate.gain,0,.011)
      ramp(bedLevel.gain,0,.01)
      stopBed(reset)
      if(reset){before=-1;lastStage='';lastTime=-1;next=0}
      suppressedUntil=-1
    }
  }
  function duck(value,shout=false){
    if(spoken===value&&!value)return
    spoken=value
    // Speech never passes through either attenuator.
    const tau=spoken?.024:.26
    ramp(voices.gain,spoken?(shout?.64:.50):1,tau)
    ramp(noise.gain,spoken?(shout?.52:.32):1,tau)
  }
  function suppress(duration){
    suppressedUntil=Math.max(suppressedUntil,ctx.currentTime+duration)
    ramp(air.frequency,3210,.014);ramp(street.frequency,1190,.017)
  }
  function frame(dt,{stage,place,night,yaw,x,z,time,underFire,floor=2,airX=null,airZ=null},play,clear){
    if(!running)return
    if(lastTime>=0&&lastTime-time>.15){
      clear();chamber()
      stopBed(true);suppressedUntil=-1;before=-1;lastStage='';next=time+1.3
    }
    lastTime=time
    if(place==='handover22'||place==='wardSilence24'){
      if(lastStage!=='handover22'){clear();chamber();ramp(bedLevel.gain,0,.017);lastStage='handover22'}
      if(bed)stopBed(true)
      return
    }
    startBed()
    if(stage!==lastStage){
      lastStage=stage;next=time+1.67+(phase%3)*.41;before=-1
    }
    // Update audio-rate targets at 25 Hz while leaving all voice playback
    // scheduled against AudioContext.currentTime, independent of the render FPS.
    if(time-before<.039&&before>=0)return
    before=time
    const outside=floor===7?1:clip((7.3-z)/6.7,0,1),window=floor===7?1:1-clip(Math.min(z,54-z)/6.7,0,1)
    const aim=Math.cos(yaw),side=Math.sin(yaw)
    const compressed=ctx.currentTime<suppressedUntil
    const danger=underFire||compressed
    const hot=['first','second','breach','last','west','roofhold','raiders','press','blockade','stand','cross','sortie'].includes(stage)
    const quiet=['arrive','seal','write','dusk','parcel','stairs','raise','viewFlag','arms','turn','deliver','sign','finale'].includes(stage)
    const loud=['arms','turn','deliver','sign','finale'].includes(stage)?.051:quiet?.22:hot?1:stage==='supply'?.48:.65
    const span=31+z,horiz=-x+Math.sin(time*.16)*8
    const pan=(horiz*aim+span*side)/Math.max(.2,Math.hypot(horiz,span))
    const tone=compressed?1220:clip((2800+10530*outside+1200*aim)*(underFire?.74:1),1750,15700)
    summary.near=outside;summary.pan=pan;summary.tone=tone
    summary.far=loud*(.92+1.06*outside)*(night?.88:1)*(danger?.88:1)
    ramp(bedLevel.gain,summary.far,.22)
    ramp(bedPan.pan,pan*.6,.04)
    ramp(ambience.gain,quiet?.48:hot?.72:.55,.24)
    ramp(street.frequency,tone,.076)
    ramp(air.frequency,compressed?3250:underFire?10000:airX!=null?4600+13200*outside:18200,compressed?.024:.135)
    ramp(stone.frequency,2750+window*2420,.16)
    ramp(wallOut.gain,(.50-.19*window)*(night?1.09:1),.18)
    for(let i=1;i<=2;i++){
      const sign=i===1?-1:1,wall=32-sign*x
      const e=nodes[i]
      ramp(e.tap.delayTime,.009+2*clip(wall,.9,38)/343,.23)
      ramp(e.p.pan,sign*aim*.73,.08)
      ramp(e.a.gain,.58/(1+.022*wall),.15)
    }
    if(quiet||time<next||spoken||!samples.city08)return
    phase++
    next=time+(hot?.73:3.51)+Math.random()*(hot?1.28:3.38)
    // Scatter short distant volleys over the diffuse bed. No two cuts
    // originate at the same direction, even when the player turns.
    const angle=[-.68,.51,-.24,.85,-1.16,.09][phase%6]
    play('_district',Math.sin(yaw+angle)*.88,(.36+.31*outside)*loud)
    if(hot&&phase%3===1)play('coverFire',Math.sin(yaw-angle)*.94,.36+.22*outside)
    if(hot&&phase%5===2)play('boom',Math.sin(yaw+angle-1.36)*.83,.21+.21*outside)
    summary.count++
  }
  function district(cue){
    const [at,len,amount]=[[.14,1.43,.37],[8.97,1.48,1.46],[21.74,1.92,1.37],[18.31,1.38,1.55],[29.94,1.24,1.17],[31.97,1.94,1.05]][phase%6]
    cue(at,len,amount,.91+Math.random()*.185,0,{key:'city08',ambient:true,attack:.055,tail:.23,cut:summary.tone*.71,wet:.18})
    if(phase%4===2)cue(11.49,2.72,.55,.69,.44,{ambient:true,attack:.068,tail:.85,cut:760,wet:.76})
  }
  return {direct,ambience,noise,wallSend,duck,frame,state,suppress,district,
    nextShot:()=>[.333,2.539,4.862][shotIndex++%3],
    info:()=>({...summary,running,spoken,bed:!!bed,gate:fxGate.gain.value,voices:voices.gain.value,noise:noise.gain.value,
      nearReturn:nodes[1].tap.delayTime.value,farReturn:nodes[2].tap.delayTime.value})}
}
