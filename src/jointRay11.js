import {Vector3 as V} from '../vendor/three.module.js'
// Cast against the axes of the rendered joints. Test the cylinder and
// both round ends of each capsule, clipped by the nearest wall.
const A=new V(),B=new V(),D=new V(),O=new V(),F=new V()
function capsule(origin,dir,a,b,r,max){
  D.subVectors(b,a);O.subVectors(origin,a)
  const len=D.lengthSq(),od=O.dot(dir),oo=O.lengthSq()-r*r,db=D.dot(dir),da=D.dot(O)
  const k=len-db*db,h=len*od-da*db,m=len*oo-da*da
  const det=h*h-k*m
  if(det>=0&&k>1e-9){
    const t=(-h-Math.sqrt(det))/k
    if(t>0&&t<max&&da+t*db>=0&&da+t*db<=len)return t
  }
  for(const end of [a,b]){
    O.subVectors(origin,end)
    const p=O.dot(dir),d=p*p-O.lengthSq()+r*r
    if(d<0)continue
    const t=-p-Math.sqrt(d)
    if(t>0&&t<max)max=t
  }
  return max
}
function links(a){
  const body=a.root.getObjectByName('body'),head=body.getObjectByName('head')
  const legs=[],arms=[]
  a.root.traverse(m=>{
    if(['thigh','shin'].includes(m.name))legs.push(m)
    if(['left','upper','fore'].includes(m.name))arms.push(m)
  })
  return {body,head,legs,arms}
}
export function bodyContact(a,origin,dir,limit){
  const {body,head,legs,arms}=a.bones??=links(a)
  a.root.updateWorldMatrix(true,true)
  let zone,near=limit,core=Infinity
  const test=(node,y1,y2,r,kind)=>{
    A.set(0,y1,0).applyMatrix4(node.matrixWorld)
    B.set(0,y2,0).applyMatrix4(node.matrixWorld)
    const z=capsule(origin,dir,A,B,r,limit)
    if((kind==='head'||kind==='torso')&&z<limit)core=Math.min(core,z)
    if(z<near){zone=kind;near=z}
  }
  const w=a.profile.width
  test(head,.038,.207,.146,'head')
  test(body,-.032,.314,.209*w,'torso')
  test(body,.325,.416,.157*w,'shoulder')
  for(const m of arms)test(m,.018,.283,.089*w,'shoulder')
  for(const m of legs)test(m,.015,.413,(m.name==='thigh'?.117:.092)*w,'leg')
  return zone?{zone,distance:near,central:core-near<.51}:null
}
// Bias a fall away from a wall. With room on both sides the motion follows
// the actor's speed, stance, impact and foot phase.
export function fallSpace(game,a){
  const yaw=a.root.rotation.y
  F.set(Math.sin(yaw),0,Math.cos(yaw))
  function free(direction,length){
    for(const s of [-.17,.17]){
      A.copy(a.pos);A.y+=.27;A.x+=s*direction.z;A.z-=s*direction.x
      length=game.wallDistance(A,direction,length)
    }
    return length
  }
  const f=free(F,1.46),b=free(F.negate(),1.46)
  if(Math.min(f,b)<1.21&&Math.abs(f-b)>.27)return f>b
}
