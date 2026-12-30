// One on-site response per authored action, keyed by the original sequence
// even when the two sides of a junction have been played in reverse.
import {answers25} from './lines25.js'
export function answerKey25(stage,chapter,ordinal){
 const id='in'+chapter+'.'+ordinal
 return answers25[stage]?.[id]?id:null
}
export function respond25(s,p,r,q,distance,narrate,unit){
 if(!r.live25||s.done||s.travel||r.finished||r.age<.073)return
 const k=q.kind,near=distance(s.goal[2])
 let active=false
 if(s.stage==='huai'&&r.live25==='in6.6')active=k==='aid'&&!!unit?.visible
 else if(k==='fight')active=s.next>0&&s.muster15
 else if(k==='aid')active=unit?.visible&&distance(unit.position)<2.27&&p.grounded
 else if(k==='carry')active=unit?.visible&&r.walking&&distance(unit.position)<3.75
 else if(k==='wheel')active=r.walked>.047
 else if(k==='march')active=r.started&&r.walked>.01
 else if(k==='dark')active=r.hot||r.age>1.77
 else if(k==='lines')active=r.detail?.open
 else if(r.work22)active=r.work22.near
 else if(r.shift24)active=r.shift24.near
 else if(s.duty)active=s.duty.on||near<2.17&&p.grounded
 else active=near<2.1&&p.grounded
 if(!active)return
 const clip=narrate(s.stage,r.live25)
 if(!clip)return
 r.live25=null
 s.stats.responses25=(s.stats.responses25||0)+1
 r.after22=Math.max(r.after22,clip.end+.139)
 if(r.age<2.47)r.until22=Math.max(r.until22,r.after22+Math.max(3.783,q.story.length*.177))
}
