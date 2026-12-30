import * as T from '../vendor/three.module.js'
// Keyed step over a broken bank, in metres in the obstacle frame.
// root x / z / desired pelvis height / lean, then each heel x / z /
// support height / ankle pitch. A planted foot uses the same coordinate
// in successive keys. The front foot steps down before the back follows.
const stages=[
 [0, 0,-.787,.719,.327,   .134,-.63,0,0,   -.133,-.893,0,0],
 [.14,.005,-.667,.604,.557, .134,-.63,0,.13, -.133,-.893,0,.067],
 [.25,.033,-.547,.8,.666, .193,-.474,.61,.351, -.133,-.886,0,.482],
 [.346,.087,-.398,.991,.784,.211,-.171,.866,.151, -.114,-.811,.208,.59],
 [.411,.112,-.227,1.178,.613,.211,-.072,.786,.017, -.112,-.704,.447,.746],
 [.495,.129,-.067,1.397,.448,.211,-.072,.786,0, -.106,-.59,.817,.649],
 [.571,.138,.094,1.477,.328,.211,-.072,.786,0, -.011,-.104,.929,.36],
 [.621,.164,.193,1.389,.222,.273,.109,.926,-.023, .047,.069,.786,.062],
 [.703,.237,.348,1.271,.161,.423,.633,.703,-.094, .047,.069,.786,.016],
 [.779,.367,.51,.993,.182,.559,.887,.157,-.135, .067,.186,.83,.315],
 [.832,.472,.679,.734,.334,.581,.969,0,.012, .128,.366,.825,.576],
 [.91,.563,.859,.629,.56,.581,.969,0,.092, .244,.731,.389,.682],
 [.968,.582,.964,.727,.384,.581,.969,0,.054, .396,.811,.037,.201],
 [1,.61,1.019,.744,.265,.722,1.138,0,.014, .472,.854,0,.089]
]
const sm=T.MathUtils.smoothstep
const {hypot,sin,sqrt,min,max}=Math
export function makeCross24(){
 const frame=new Float64Array(13)
 return {pose:frame,at:new T.Vector3(),ankle:[new T.Vector3(),new T.Vector3()],pitch:[0,0],hip:0,yaw:0,lean:0,progress:0}
}
export function cross24(m,root,bank,t){
 let i=1
 while(i<stages.length-1&&stages[i][0]<t)i++
 const a=stages[i-1],b=stages[i],d=sm(t,a[0],b[0]),s=m.pose
 for(let j=1;j<13;j++){
   const k=j===1||j===2||j===3||j===4?.491*d+.509*(t-a[0])/(b[0]-a[0]):d
   s[j]=a[j]+(b[j]-a[j])*k
 }
 const yaw=m.yaw=.219*sin(t*3.69)-.051
 const C=Math.cos(yaw),S=Math.sin(yaw),sy=root.scale.y
 m.progress=t;m.at.copy(bank);m.lean=s[4]
 let height=s[3]
 for(let j=0;j<2;j++){
    const u=5+4*j,dx=s[u]-s[1],dz=s[u+1]-s[2]
    const x=(C*dx-S*dz)/root.scale.x,z=(C*dz+S*dx)/root.scale.z
    const h=s[u+2]
    m.ankle[j].set(x,h,z);m.pitch[j]=s[u+3]
    const projection=(x-(j?-.09:.09))**2+z*z
    height=min(height,h+sy*(.093+sqrt(max(.078,.818**2-projection))))
 }
 m.hip=height
 root.position.set(bank.x+s[1],bank.y+height-.705*sy,bank.z+s[2])
 root.rotation.y=yaw
 for(const p of m.ankle)p.y=(p.y+bank.y-root.position.y)/sy
}
export function heel24(foot,root,lead,q,boot,sole){
 const i=lead?0:1
 foot.ankle.copy(q.ankle[i])
 foot.angle=q.pitch[i]
 foot.yaw=(lead?.123:-.156)-q.yaw
 foot.roll=0
 boot.rotation.set(foot.angle,foot.yaw,0,'YXZ')
 foot.ankle.y+=sole(boot)
}
export function ledge24(q,root,body,inv,lead,end,target,rotation){
 const d=q.progress
 const lock=lead?sm(d,.012,.172)*(1-sm(d,.363,.518)):sm(d,.003,.122)*(1-sm(d,.392,.602))
 if(lock<.001)return
 target.set(lead?.448:-.311,.805,lead?-.063:-.177).add(q.at)
 target.sub(root.position).applyQuaternion(rotation.copy(root.quaternion).invert()).divide(root.scale)
 target.sub(body.position).applyQuaternion(inv).divide(body.scale)
 end.lerp(target,lock)
}

