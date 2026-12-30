import * as T from '../vendor/three.module.js'
import {chain} from './rowers17.js'
const V=T.Vector3,S=T.MathUtils.smoothstep,M=T.MathUtils.lerp
const {sin,cos,max,min,abs}=Math
const seating=[[-.287,.041,-3.289,-.037],[.288,.039,-3.311,.071],[.286,.424,-4.148,-.076],[-.299,.424,-4.202,.059]]
const sides=[-1,1],pick=(node,name)=>node.children.filter(q=>q.name===name)
const A=new V(),B=new V(),K=new V()
function connect(model){
  const body=model.root.getObjectByName('body')
  const head=body.getObjectByName('head')
  const legs=sides.map((s,i)=>[s,pick(model.root,'thigh')[i],pick(model.root,'shin')[i],pick(model.root,'boot')[i]])
  return {model,root:model.root,body,head,legs}
}
function settle(q,t,spot,entry,sea){
  const [x,y,z,yaw]=seating[spot],p=q.model.profile
  const turning=spot===0?-1:1,side=spot===2?1.222:1.575,fromZ=spot===2?-4.44:-3.761
  const sitting=S(entry,.47,1),up=S(entry,.024,.61),over=S(entry,.251,.889)
  const yawIn=-turning*1.127
  const wave=.012*sin(t*3.662+spot*1.472)
  const lean=spot===3?-.113:.081
  const height=y+.126+.168*sin(Math.PI*over)
  const settleY=height+.219*(1-sitting)
  // Ease the upper torso over the lip first, then bring both legs aboard
  // before sitting. The camera and the two oar arcs remain clear.
  q.root.position.set(M(side*turning,x,over),M(sea-1.143,settleY-.122,up),M(fromZ,z,over))
  q.root.rotation.set(0,M(yawIn,yaw,sitting),0)
  q.root.visible=true
  q.model.pose({profile:p,time:t,age:t+.012,disarmed:true,aim:0,move:0,speed:0,distance:3.31,death:0,
    crouch:up*.3,wade17:1-up,injured:spot===3,lowWound:spot===3,bandaged:true,attention:.287*sin(t*.514+spot)})
  const swivel=.23*sin(t*.543+spot*3.2)
  const hip=M(.882,.137+.018*spot,S(entry,.201,.91))
  q.body.position.set(.013*sin(t*.741+spot),hip+.28*wave,-.031*sitting)
  q.body.rotation.set(.286+lean+.08*sin(t*.663+spot)+.237*sin(up*3.14),.055*swivel,turning*.124*(1-sitting)+wave,'YXZ')
  q.head.rotation.x=.133-.163*sin(t*.619+spot)-.611*q.body.rotation.x
  q.head.rotation.y=swivel;q.head.rotation.z=wave*1.112
  let longest=0
  for(const [s,thigh,shin,boot]of q.legs){
    A.set(s*.09,0,0).applyQuaternion(q.body.quaternion).add(q.body.position)
    const tuck=S(entry,.39+(s>0?.066:0),.92)
    B.set(s*(.134+.039*tuck),M(.055,.107,tuck)+.26*sin(Math.PI*tuck),M(.031,.445+.063*s*turning,tuck))
    K.set(s*.417,1.62,.583)
    if(up<.17)B.y=max(B.y,A.y-.822)
    longest=max(longest,chain(thigh,shin,A,B,K,.42)/.84)
    boot.position.copy(B);boot.rotation.set(.043-.37*tuck,.117*s,0,'YXZ')
  }
  if(!q.record)q.record={}
  Object.assign(q.record,{spot,entry,longest,x:q.root.position.x,y:q.root.position.y,z:q.root.position.z})
}
export function passengers27(g,group){
  const hold=new T.Group(),actors=new Map()
  hold.name='靠舷与落座 · 接回的人';group.add(hold)
  let now=[],started=0,previous=0,leg=-1
  function load(seed){
    if(actors.has(seed))return actors.get(seed)
    const model=g.soldier('ally',seed)
    model.setYear16(1949,false);model.warm26()
    model.root.visible=false
    hold.add(model.root)
    const person=connect(model)
    actors.set(seed,person)
    return person
  }
  function reset(){
    for(const a of actors.values())a.root.visible=false
    now=[];leg=-1
  }
  function start(v){
    reset()
    leg=v.leg
    for(let j=0;j<3;j++)now.push(load(352+leg*3+j))
    if(leg===1)now.push(load(361))
    previous=v.rescued;started=-9
    v.frame27=(main,deck)=>{
      hold.quaternion.copy(main.quaternion)
      hold.position.copy(deck.position).applyQuaternion(main.quaternion).add(main.position)
    }
    v.boarded27=()=>now.filter(m=>m.root.visible).map(m=>({face:m.model.profile.face,...m.record}))
  }
  function update(v,hook,cord){
    if(leg!==v.leg)start(v)
    const t=v.time
    if(previous<v.rescued){started=v.recovered27??t;previous=v.rescued}
    const a=v.mark,d=a.z-v.distance,pull=S(v.saveTime,.224,2.302)
    const afloat=a.kind==='rescue'&&d<68
    const j=min(2,v.rescued),side=j===0?-1:1
    const sea=-.466+.083*sin(t*2.66+side)
    const X=M(a.x-v.x,side*(j===2?1.222:1.575),pull)
    const Z=M(-d,j===2?-4.44:-3.761,pull)
    hook.visible=afloat;cord.visible=afloat&&v.saveTime>.046
    hook.position.set(X,sea+.082+S(v.saveTime,2.318,3.39)*.331,Z)
    hook.rotation.set(1.51,.08*sin(1.09*t),t*.52)
    for(let i=0;i<now.length;i++){
      const actor=now[i]
      if(i===3||i<v.rescued){
        const blend=i===v.rescued-1&&t-started<1.6?min(1,.664+(t-started)*.421):1
        settle(actor,t,i,blend,sea)
      }else if(i===j&&afloat){
        const rise=S(v.saveTime,2.302,3.39)
        settle(actor,t,i,.664*rise,sea)
        if(v.saveTime<2.304){
          actor.root.position.set(X,sea-1.143,Z)
          actor.root.rotation.y=M(Math.atan2(-X,-Z),-side*1.127,pull)
        }
      }else actor.root.visible=false
    }
    if(cord.visible){
      const start=A.set(.451*side,.38,-3.611)
      cord.position.lerpVectors(start,hook.position,.5)
      const vec=B.subVectors(hook.position,start)
      cord.scale.y=vec.length();cord.quaternion.setFromUnitVectors(K.set(0,1,0),vec.normalize())
    }
  }
  return {start,reset,update}
}
