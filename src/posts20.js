// A post may share a chapter slot with a quiet walk, a trip to the
// magazine and an earlier fight. Write the occupied post separately so
// reloading after the handover cannot replay a delivery or an attack.
const slots=new Map([['second',2],['west',7],['roofhold',11],['raiders',11],
  ['press',12],['blockade',13],['stand',15]])
export function heldPost20(s,p){
  if(s.front15||s.trip||s.visiting||s.place!=='room'&&s.place!=='roof')return null
  if(!slots.has(s.stage)||slots.get(s.stage)!==s.check||!s.wave)return null
  return {slot:s.check,key:s.stage,place:s.place,x:p.pos.x,z:p.pos.z,yaw:p.yaw,pitch:p.pitch}
}
export function resumePost20(slot,stats,entry){
  const a=stats.post20
  if(!a||!slots.has(a.key)||a.slot!==slot||slots.get(a.key)!==slot)return entry
  const [,day,,,,,night,place='room']=entry
  if(place!==a.place||!stats.kit||![a.x,a.z,a.yaw,a.pitch].every(Number.isFinite))return entry
  if(Math.abs(a.x)>32||a.z<.19||a.z>54||Math.abs(a.pitch)>1.58)return entry
  return [a.key,day,a.x,a.z,a.yaw,a.pitch,night,place]
}
