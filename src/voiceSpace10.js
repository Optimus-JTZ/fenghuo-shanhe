// A mono dialogue channel, independent of the effects compressor's ducking
// and suppression filters. Keep the original recording for lip sync.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const profiles={
  // [extra path in metres, relative amplitude, horizontal image position].
  // The roof has only a parapet and a stairwell. Across the lane, a wider
  // pair of walls throws the sound back later than the low warehouse ceiling.
  room:{send:.29,cut:5700,tail:.405,scatter:.54,paths:[
    [2.42,.81,-.31],[4.19,.68,.67],[6.31,.54,-.83],[9.89,.41,.18],[12.67,.35,-.61],[14.13,.26,.74]
  ]},
  roof:{send:.103,cut:7100,tail:.152,scatter:.23,paths:[
    [1.85,.78,.14],[5.38,.36,-.51],[10.89,.23,.65]
  ]},
  exit:{send:.235,cut:4650,tail:.494,scatter:.55,paths:[
    [3.42,.56,.18],[7.08,.73,-.71],[10.57,.43,.82],[13.83,.35,-.28],[19.29,.28,.57]
  ]},
  letter:{send:.043,cut:4650,tail:.17,scatter:.35,paths:[
    [2.84,.68,-.47],[4.43,.54,.38],[7.73,.25,-.22]
  ]}
}

// Stereo FIR coefficients only. There is no playback source or feedback loop.
// The irregular short returns spread consonants across different surfaces.
// Their times stay fixed while the player turns, avoiding pitch modulation.
function response(ctx,profile){
  const rate=ctx.sampleRate,buf=ctx.createBuffer(2,Math.ceil(rate*profile.tail),rate)
  const left=buf.getChannelData(0),right=buf.getChannelData(1)
  let seed=10973
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function reflect(delay,level,pan){
    const k=Math.round(delay*rate),ear=Math.round(pan*.00058*rate)
    left[k+Math.max(0,ear)]+=level*Math.sqrt((1-pan)*.5)
    right[k-Math.min(0,ear)]+=level*Math.sqrt((1+pan)*.5)
  }
  let early=0
  for(const [metres,level,pan] of profile.paths){
    reflect(metres/343,level,pan)
    early+=level*level
  }
  // Build a finite diffuse tail whose energy is proportional to the first
  // reflected arrivals. End below -60 dB with no periodic comb of echoes.
  const returns=[],onset=.021
  let energy=0
  for(let t=onset;t<profile.tail;t+=.00007+.00022*random()){
    const level=(2*random()-1)*Math.exp(-7.9*(t-onset)/(profile.tail-onset))
    returns.push([t,level,1.9*random()-.95]);energy+=level*level
  }
  const amplitude=profile.scatter*Math.sqrt(early/energy)
  for(const [t,level,pan] of returns)reflect(t,level*amplitude,pan)
  const scale=1/Math.sqrt(early*(1+profile.scatter**2))
  for(let i=0;i<left.length;i++){left[i]*=scale;right[i]*=scale}
  return buf
}

export function createVoiceSpace(ctx,output){
  const input=ctx.createGain()
  input.channelCount=1;input.channelCountMode='explicit'
  function filter(type,hz,q){
    const node=ctx.createBiquadFilter()
    node.type=type;node.frequency.value=hz;node.Q.value=q
    return node
  }
  // Web Audio specifies Q in decibels for high-pass/low-pass nodes.
  const base=filter('highpass',65,-3.4),air=filter('lowpass',16600,-3.3)
  const word=filter('peaking',2210,.76),distanceShelf=filter('highshelf',5100,0)
  // Keep the consonants distinct without the brittle edge that appears
  // on near-field shouts when the effects compressor ducks.
  const edge=filter('peaking',3470,1.14),warm=filter('peaking',234,.738)
  const panNode=ctx.createStereoPanner(),direct=ctx.createGain()
  const wall=filter('lowpass',5400,-4),send=ctx.createGain()
  direct.gain.value=send.gain.value=0
  input.connect(base);base.connect(air);air.connect(distanceShelf);distanceShelf.connect(word)
  word.connect(edge);edge.connect(warm);warm.connect(panNode);panNode.connect(direct);direct.connect(output)
  base.connect(wall);wall.connect(send)
  const cache=new Map(),last=new Map()
  let zone=null,convolver=null
  function update(param,value,now,snap,tau){
    if(!snap&&last.get(param)===value)return
    last.set(param,value)
    if(snap){
      param.cancelScheduledValues(now);param.setValueAtTime(value,now)
    }else param.setTargetAtTime(value,now,tau)
  }
  function removeReturn(){
    if(!convolver)return
    send.disconnect(convolver);convolver.disconnect();convolver=null
  }
  function reset(){
    const now=ctx.currentTime
    removeReturn()
    // Stop old reflections even if a checkpoint immediately starts a new line.
    update(send.gain,0,now,true,0)
    direct.gain.cancelScheduledValues(now)
    direct.gain.setTargetAtTime(0,now,.003)
    last.clear();zone=null
  }
  function set(opts={},immediate=false){
    const where=Object.hasOwn(profiles,opts.zone)?opts.zone:'room'
    const profile=profiles[where],now=ctx.currentTime,snap=immediate||zone===null
    if(where!==zone){
      removeReturn();zone=where
      if(!cache.has(zone))cache.set(zone,response(ctx,profile))
      convolver=ctx.createConvolver()
      convolver.normalize=false
      convolver.buffer=cache.get(zone)
      send.connect(convolver);convolver.connect(output)
    }
    const letter=zone==='letter',shout=!!opts.shout,blocked=!letter&&!!opts.occluded
    const metres=letter?1:clamp(Number.isFinite(opts.distance)?opts.distance:2,.45,45)
    const d=clamp(Math.log2(1+Math.max(0,metres-1)/3)/3,0,1)
    const pan=clamp(Number.isFinite(opts.pan)?opts.pan:0,-1,1)*(letter?.12:blocked?.46:.72)
    const loss=(shout?2.95:4.8)*d+(blocked?2.1:0)
    const gain=10**(-loss/20)
    const cutoff=(blocked?5950:17600)*(1-.46*d)*(1-.18*Math.abs(pan))
    const wet=profile.send*(.20+.8*d+(blocked?.23:0))*(shout?1.07:1)
    update(direct.gain,gain,now,snap,.046)
    update(panNode.pan,pan,now,snap,.032)
    update(air.frequency,Math.min(.46*ctx.sampleRate,Math.max(3550,cutoff)),now,snap,.046)
    update(distanceShelf.gain,-2.2*d-1.05*Math.abs(pan),now,snap,.046)
    update(word.gain,(shout?-.422:-.21)+.819*d+(blocked?.41:0),now,snap,.061)
    update(edge.gain,opts.narrator?-.52:shout?-2.71:-1.65,now,snap,.06)
    update(warm.gain,opts.narrator?.485:shout?.853:1.14,now,snap,.046)
    update(wall.frequency,profile.cut*(1-.25*d),now,snap,.055)
    update(send.gain,wet,now,snap,.055)
  }
  return {input,set,reset}
}
