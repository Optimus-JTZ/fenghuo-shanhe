import {tracks} from './motion08_data.js'

// Position and angle channels from Blender-evaluated CMU BVH. The root keeps
// the campaign trajectory, movement clips use distance rather than wall time.
// Cues, stopping, jumping and turning are played at their own normalized clocks.
const {min,max,abs,sin,PI}=Math
const sat=x=>max(0,min(1,x)),mix=(x,y,t)=>x+(y-x)*t
const smooth=x=>{x=sat(x);return x*x*(3-2*x)}
function sample(clip,t,out,first=0,count=10,loop=false){
  const {samples:n,channels:c,curve}=clip
  const r=loop?(t-Math.floor(t))*n:sat(t)*(n-1)
  const i=r|0,f=r-i
  const a=i*c+first,b=(i+1<n?i+1:loop?0:i)*c+first
  for(let k=0;k<count;k++)out[k]=mix(curve[a+k],curve[b+k],f)*.0001
}
const values=()=>new Float32Array(13)
const seedOf=(id,s)=>{const x=sin((id+13.172)*72.91+s*35.137)*5503.244;return x-Math.floor(x)}

// Stable variations belong to the person, not the renderer slot. Reusing a
// rig for a new wave must never carry the last occupant's motion history.
export function captureMotion(seed){
  let id,walk,dash,tempo,reach,stepBias,drive,locker,turnSide
  let prev=0,stopT=2,turnT=2,turnSign=1
  const a=values(),b=values(),w=values(),s=values(),t=values()
  const q={id:seed,lean:0,twist:0,bank:0,sway:0,bob:0,
    headTurn:0,headNod:0,headBank:0,key:0,tempo:1,span:1,phase:0,
    stride:1,tilt:0,pace:0,slant:0,posture:0,rest:0,width:1,carry:0,wrist:0}
  function identify(profile){
    if(id===(profile?.id??seed))return q
    id=profile?.id??seed
    const r=k=>seedOf(id,k)
    q.id=id;walk=(r(0)<.45?tracks.quick:tracks.brisk)
    dash=(r(1)<.58?tracks.dash:tracks.bound)
    tempo=q.tempo=profile?.tempo??(.935+.127*r(2))
    q.stride=profile?.stride??(.93+.14*r(3))
    q.phase=r(4);q.width=.81+.43*r(5)
    q.slant=r(6)*2-1;q.rest=r(7)*2-1;q.posture=r(8)*2-1
    q.carry=r(9)*2-1
    reach=.79+.40*r(10);stepBias=-.21+.38*r(11)
    drive=.82+.32*r(12);locker=r(13)*3.3;turnSide=r(14)<.5?-1:1
    prev=0;stopT=turnT=2
    return q
  }
  function pose(dt,time,run,speed,phase,vault,climb,signal,cue,crouch,roll,brace,hurt,alive,reset){
    const w0=smooth((speed-1.18)/.78)
    const w1=q.pace=smooth((speed-1.68)/1.31+stepBias)
    sample(walk,phase,a,0,10,true);sample(dash,phase,b,0,10,true)
    sample(tracks.easy,phase,t,0,10,true)
    sample(tracks.idle,time*tempo/7.56+q.phase,w,0,10,true)
    sample(tracks.scan,time*tempo/6.1+locker,s,0,10,true)
    const moving=run*(1-.4*crouch),rest=(1-moving)*(1-vault)*(1-.66*hurt)
    const alert=(1-.89*brace)*(1-.78*signal)
    for(let k=0;k<10;k++){
      let raw=mix(mix(t[k],a[k],w0),b[k],w1)
      // Running trial 139_10 has noisy optical head data at one turnaround.
      if(k>=5&&k<=7&&dash===tracks.bound)raw=a[k]
      t[k]=raw*moving*drive+w[k]*rest*(k>=5&&k<=7?.44:.60)
    }
    q.sway=t[0]*.7
    q.bob=t[1]*.88
    q.lean=t[2]*.74
    q.twist=t[3]*.92
    q.bank=t[4]*.93
    q.hipTurn=t[8];q.hipRoll=t[9]
    q.headTurn=(t[6]*.75+s[6]*.18*rest)*alert
    q.headNod=(t[5]*.58+s[5]*.095*rest)*alert
    q.headBank=(t[7]*.39+s[7]*.064*rest)*alert
    q.wrist=0
    if(reset){stopT=turnT=2}
    else{
      if(prev>.87&&run<=.87&&climb<0&&alive>.99)stopT=0
      if(turnT>=1&&abs(roll)>.17&&run>.25){
        turnT=0;turnSign=roll<0?-1:1
      }
      turnT+=dt*tempo*1.8;stopT+=dt*tempo*1.35
    }
    prev=run
    if(stopT<1){
      sample(tracks.stop,stopT,a)
      const f=sin(stopT*PI)*(1-vault)*(1-crouch)*alive
      q.bob+=.31*f*a[1];q.twist+=.24*f*a[3]*turnSide
      q.bank+=.21*f*a[4]*turnSide;q.lean+=.22*f*a[2]
    }
    if(turnT<1){
      sample(tracks.turn,turnT,a)
      const f=sin(turnT*PI)*run*turnSign
      q.sway+=.15*f*a[0];q.twist+=.21*f*a[3]
      q.bank+=.61*f*a[4];q.headTurn+=.16*f*a[6]
    }
    if(vault>.001){
      sample(tracks.cross,climb,a)
      const f=vault*smooth(climb*6)
      q.sway+=a[0]*.32*f;q.lean+=a[2]*.38*f;q.twist+=a[3]*.43*f
      q.bank+=a[4]*.48*f;q.headNod+=a[5]*.27*f;q.headTurn+=a[6]*.55*f
    }
    if(crouch>.003&&!hurt&&climb<0){
      sample(tracks.duck,crouch,a)
      const f=crouch*(1-.50*brace)
      q.sway+=a[0]*.21*f;q.lean+=a[2]*.32*f;q.twist+=a[3]*.14*f*turnSide
      q.bank+=a[4]*.24*f*turnSide;q.headNod+=a[5]*.11*f
    }
    if(signal>.0001&&cue){
      sample(tracks.signal,(cue.time-5.20)/2.14,a,0,13)
      q.sway-=.23*a[0]*signal;q.lean+=.38*a[2]*signal
      q.twist-=.25*a[3]*signal;q.bank-=.16*a[4]*signal
      q.headTurn+=.21*a[6]*signal;q.headNod+=.19*a[5]*signal
      q.wrist=signal*max(-.045,min(.055,(a[10]+.16)*.24))
    }
    q.sway*=alive;q.bob*=alive
    q.tilt=run*max(-1,min(1,q.twist*5.1+q.hipRoll*2.1))
    return q
  }
  function leg(lead,cycle,support,swing,speed,out){
    const flat=cycle<support
    const u=flat?.5*cycle/support:.5+.5*swing
    const k=lead?10:15
    sample(walk,u,a,k,5,true);sample(dash,u,b,k,5,true)
    sample(tracks.easy,u,t,k,5,true)
    const w0=smooth((speed-1.18)/.78)
    for(let j=0;j<5;j++)t[j]=mix(mix(t[j],a[j],w0),b[j],q.pace)
    const heel=-.119*(1-smooth(cycle/support*4.1))
    const toe=.436*smooth((cycle/support-.68)/.32)
    const arc=flat?0:sin(PI*swing)
    const pitch=max(-.29,min(1.27,t[3]*.8))
    out.pitch=flat?heel+toe:mix(mix(.436,-.119,smooth(swing)),pitch,smooth(arc*2))
    const arcZ=mix(-.5,.5,smooth(swing))*support
    out.step=flat?support*.5-cycle:mix(arcZ,t[2],.96*smooth(arc*2))
    out.lift=arc*reach*max(.032,min(.223,t[1]-.125*max(0,sin(out.pitch))))+.024*arc
    out.wide=t[0]*.77;out.pole=t[4]*3
  }
  function land(death){
    if(!death)return
    const u=death<.76?.56*smooth((death-.17)/.59)**1.54:.56+.44*sat((death-.76)/.24)
    sample(tracks.land,u,t,0,3)
    q.descent=sat(t[0]/1.14)
    q.torso=sat(t[1]/1.15)
    q.headFall=sat(t[2]/1.14)
    // Recover from the measured contact without bending through the floor.
    const relax=smooth((death-.76)/.24)
    q.descent=mix(q.descent,1,relax)
    q.torso=mix(q.torso,1,relax)
    q.headFall=mix(q.headFall,1,relax)
    return q
  }
  return {identify,pose,leg,land}
}
