import * as T from '../vendor/three.module.js'
import {chain} from './rowers17.js'
const {sin,cos,PI,min,max,abs,exp}=Math,H=PI*.5
const V=T.Vector3,Q=T.Quaternion
const from=new V(),to=new V(),high=new V(),eye=new V(),axis=new V(),Y=new V(0,1,0),turn=new Q().setFromAxisAngle(Y,H),basis=new Q()
const qpos=new V(),size=new V(),sides=[-1,1]
const sat=x=>min(1,max(0,x))
const piece=(root,name,i)=>root.children.filter(q=>q.name===name)[i]
export function convalescence27({s,p,g}){
  let role=null,last=-1
  function hide(){
    if(!role)return
    role.actor.root.visible=false
    role.actor.retire26?.()
    g.scene.userData.cot27=null
    role=null;last=-1
  }
  function bind(site,spec){
    hide()
    const ward=site.ward27
    if(!ward)return
    const actor=g.soldier('ally',ward.slot)
    actor.setYear16(spec.year,false)
    actor.warm26()
    const root=actor.root,body=root.getObjectByName('body')
    if(!body)return
    const head=body.getObjectByName('head')
    const limbs=sides.map((sign,i)=>[sign,piece(root,'thigh',i),piece(root,'shin',i),piece(root,'boot',i)])
    role={site,ward,actor,body,head,limbs,attention:0,shock:0,breath:0,leg:0,valid:true}
    root.name=ward.name+' · 等候后送'
    g.scene.userData.cot27=role
    frame()
  }
  function alarm(pos,force){
    if(!role||!pos)return
    const d=role.actor.root.position.distanceTo(pos)
    role.shock=max(role.shock,sat(force*(1-d/17)))
  }
  function frame(){
    if(!role)return
    const {actor,ward,body,head,limbs}=role
    const {root,profile}=actor,rec=ward.cot.rec
    const live=rec.live19||rec.matrix
    const t=s.time,seed=ward.slot
    const rate=1.22+.31*sin(seed*1.22)
    const dt=last<0?0:min(.131,max(0,t-last))
    last=t
    const air=sin(t*rate+seed*.723)+.226*sin(t*rate*2.014)
    const effort=sat(2.733*(sin(t*.52+seed*.414)-.641))
    const shock=role.shock
    role.shock*=exp(-dt*2.83)
    role.breath=air
    live.decompose(qpos,basis,size)
    // The cot and its occupant have the same moving frame, including the
    // pose of a settled, shifted stretcher restored from a checkpoint.
    root.quaternion.copy(basis).multiply(turn)
    root.position.copy(qpos)
    if(!rec.batch||rec.index>=rec.batch.size){
      root.visible=false;return
    }
    root.visible=true
    const dist=root.position.distanceTo(p.pos)
    const delta=eye.copy(p.pos).sub(root.position)
    const side=axis.set(1,0,0).applyQuaternion(root.quaternion)
    const look=sat((3.9-dist)*.57)
    const lean=delta.dot(side)/max(1,dist)
    role.attention+=(lean*look-role.attention)*(1-exp(-dt*3.424))
    actor.pose({profile,time:t+.002,age:t,aim:0,move:0,speed:0,crouch:0,death:0,injured:true,bandaged:true,disarmed:true,
      hit:0,lowWound:false,attention:role.attention,distance:dist})
    // Local axes face upwards in the lying pose. Keep the head on the
    // rolled pillow while the chest rises independently under breathing.
    const scale=root.scale
    const rest=.628-.719/scale.z
    body.position.set(.007*sin(seed),(.897+.0032*air)/scale.y,rest)
    body.rotation.set(-1.526+.009*air+.024*effort+.058*shock,.015*sin(seed*3),.012*sin(t*.87+seed),'YXZ')
    body.morphTargetInfluences[0]=.085
    head.position.set(.0,.52,.067+.004*air+(seed===366?-.017:seed===365?-.008:seed===364?.002:0))
    head.rotation.set(.185+.034*effort+.021*air+.113*shock,.28*sin(seed*2.16)+.072*cos(t*.814+seed)+.713*role.attention,.056*sin(seed),'YXZ')
    let longest=0
    for(const [sign,thigh,shin,boot]of limbs){
      const highKnee=(seed%2===0?1:-1)===sign
      const leg=highKnee?.022*effort:0
      from.set(sign*.088,0,0).applyQuaternion(body.quaternion).add(body.position)
      to.set(sign*(.102+.011*cos(seed*1.28+sign)),(.967+.009*cos(sign+seed)+.008*shock)/scale.y,rest+(highKnee?.787-leg:.834))
      high.set(sign*.22,1.47,.014)
      longest=max(longest,chain(thigh,shin,from,to,high,.42))
      boot.position.copy(to)
      boot.rotation.set(-1.352+(highKnee?.036:.113)+.036*sin(t*.537+sign),.128*sign,.416*sign,'YXZ')
    }
    ward.quilt?.update(limbs,root.scale,t)
    role.leg=longest
    role.valid=longest<.852&&Number.isFinite(body.position.y+head.position.y)
  }
  return {hide,bind,frame,alarm}
}
