import {Vector3} from '../vendor/three.module.js'
const {atan2,sqrt,sin,cos,min,max,exp}=Math
const zero=new Vector3(),mate=new Vector3(),pencil=new Vector3()
const square=x=>x*x
const clamp=(n,a=0,b=1)=>min(b,max(a,n))
const ease=t=>clamp(t)*clamp(t)*(3-2*clamp(t))
const blend=(a,b,t)=>a+(b-a)*t
const interval=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
const draw=new Set([6,7,8,9,12,15,18,19,20,21,23,27,60,61,62,66,67])
const smiles=new Set([8,9,33,60,61,63,64,65,67,68])
const steady=new Set(['deliver','sign','finale','arrive','write'])
export function partner23(state,a,player,friends,game,dt){
 const s=state.stage,tag=state.line,k=tag?.index,t=state.time
 if(a.side!=='ally'||a.id>1||!a.live||!steady.has(s)||state.visiting||state.front15){
   a.focus23=null;return null
 }
 const v=a.focus23??={age:0,look:new Vector3(),down:0,nod:0,glad:0,leading:0,pen:0,shake:0,sympathy:0,reach:0}
 const updating=rate=>1-exp(-max(0,dt)*rate)
 const active=tag&&tag.actor>=0,spoke=active&&a.id===tag.actor
 const id=a.id,am=id===1
 const friend=friends[1-id],close=s==='sign'||s==='deliver'||s==='finale'
 const reply=active&&!spoke&&!!friend.root.visible
 const age=active?t-tag.start:0,remaining=active?tag.end-t:0
 const emphasis=interval(age,.07,.24,.392,.76)
 const hold=reply?interval(age,.177,.336,.447,.723):0
 const atPage=s==='arrive'||s==='write'
 const pen=game.pen23?.result
 const moving=!!(pen?.active&&s==='sign'&&state.actionProgress>0)
 const pointing=spoke&&draw.has(k)&&remaining>.563
 const endLook=active&&k===26||s==='finale'&&state.elapsed>9
 const memory=active&&((am&&k===20)||(!am&&k===64))
 v.age+=dt
 mate.copy(friend.pos)
 mate.y+=1.504-(friend.crouch||0)*.406
 if(close)pencil.set(35.21,.931,11.887)
 else pencil.set(10.086,.962,16.97)
 if(pen?.active&&s==='sign')pencil.copy(pen.tip)
 let paper=moving?1:pointing?interval(age,.134,.479,.942,1.271)*.94:
  reply&&[60,66,67,7,19].includes(k)?interval(age,.427,.84,1.61,2.014):!active&&s!=='finale'?.63:0
 if(endLook)paper=0
 if(s==='sign'&&am&&k===19)paper=max(paper,ease(age*1.18))
 const peer=active&&(reply||spoke&&tag.look19===1-id)||s==='finale'&&state.elapsed<9&&!endLook
 const ref=peer?mate:player.pos
 zero.copy(ref).lerp(pencil,paper)
 if(memory)zero.y-=.162*interval(age,.55,1.11,1.92,2.31)
 if(!v.init){v.look.copy(zero);v.init=true}
 v.look.lerp(zero,updating(moving?26:12.93))
 const dx=v.look.x-a.pos.x,dz=v.look.z-a.pos.z
 const h=max(.1,sqrt(square(dx)+square(dz)))
 v.bearing=atan2(dx,dz)
 v.depth=h
 v.dy=atan2(1.52-.421*(a.crouch||0)-v.look.y,h)
 v.down=blend(v.down,paper,updating(13))
 v.pen=blend(v.pen,moving?1:0,updating(9))
 const soft=spoke&&smiles.has(k)&&!tag.shout
 const grin=soft?((k===65&&am)?.969:k===33?.614:.408)*interval(age,.18,.44,max(.57,tag.end-tag.start-.357),tag.end-tag.start+.15):0
 v.glad=blend(v.glad,grin,updating(soft?8.26:3.7))
 v.shake=blend(v.shake,k===65&&am&&spoke?interval(age,.331,.814,2,2.548):0,updating(11))
 v.sympathy=blend(v.sympathy,reply&&(k===62||k===20||k===17||k===66||k===67)?.827:0,updating(5.363))
 v.leading=blend(v.leading,spoke&&pointing?1:.1,updating(9.715))
 v.nod=blend(v.nod,hold*.107+emphasis*(spoke?.076:.029)-
   (spoke&&k===60?.097*interval(age,.21,.416,.716,1.013):0)+v.shake*.072*sin(t*17.1),updating(16))
 // After passing the pencil the writer keeps his hips by the desk.
 // Reach is evaluated in camera-independent world space.
 const diff=v.bearing-a.root.rotation.y
 const angle=atan2(sin(diff),cos(diff))
 const base=am&&s==='sign'?1.517:am&&s==='deliver'?1.901:close&&!am?.192:null
 if(base!=null){
   const q=v.bearing-base
   const target=base+clamp(atan2(sin(q),cos(q)),-.46,.52)
   a.root.rotation.y+=atan2(sin(target-a.root.rotation.y),cos(target-a.root.rotation.y))*updating(6)
 }else a.root.rotation.y+=clamp(angle,-1.11,1.11)*updating(am?3.13:3.572)
 a.pitch=-v.dy
 v.reach=blend(v.reach,spoke&&[60,27,67].includes(k)?interval(age,.153,.736,1.37,1.92):0,updating(12.1))
 return v
}
export function expression23(a,v){
 const p=a.focus23
 if(!p){v.letter23=null;return}
 const delta=p.bearing-a.root.rotation.y
 const yaw=clamp(atan2(sin(delta),cos(delta)),-.925,.925)
 const droop=a.injured?.25:.061
 v.attention=1
 v.gaze=yaw;v.yaw=yaw*.79
 v.up=clamp(-p.dy-.071*p.nod,-.431,.368)
 v.pitch=clamp(p.dy-droop,-.41,.59)+p.nod+.043*p.sympathy
 v.roll=clamp(v.roll*.284+p.sympathy*.082+.063*p.glad,-.134,.134)
 v.browL=clamp(v.browL+.264*p.sympathy+.338*p.glad,-.83,.92)
 v.browR=clamp(v.browR+.193*p.sympathy+.228*p.glad,-.83,.92)
 v.pull=clamp(v.pull+.711*p.glad,-.741,.978)
 v.squint=clamp(v.squint+p.shake*.197-.074*p.sympathy,0,.851)
 v.offer=max(v.offer,p.reach*.815)
 v.letter23=p
}

