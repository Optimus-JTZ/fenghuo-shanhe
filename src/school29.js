import {quilt27} from './quilt27.js'
import {chalk} from './indoor27.js'
const {PI}=Math,H=PI/2
// The school is revisited on three different dates, in three arrangements.
// Only the current arrangement is present in rendering, navigation, bullet
// tests, irradiance and casualty posing. Each article keeps its own damage.
export function teach29(ctx,roster){
 const {p,site,furniture,box,draw,attach}=ctx
 const q=site.blackboard29.q
 const first=q.records.find(r=>r.batch.geo.type==='PlaneGeometry')
 const parents=[]
 const base=p.furniture.filter(item=>item.model==='lesson27'||item.model==='books27'||item.model==='bench29')
 const alternate=(key,x,z,a=0,s=1,col=0xffffff,mat='oak',force=.973)=>{
    const record=furniture(key,x,z,a,s,col,mat,force)
    const item=record.q
    item.shifted29=true;item.absent28=true;item.box.disabled=true
    parents.push(item);return record
 }
 const cot=alternate('cot27',1.357,.478,H)
 const second=alternate('cot27',-1.413,.468,-H,1,0xd4c09e)
 const shields=[]
 for(const [x,z,a]of [[1.327,-1.411,0],[1.48,2.197,PI],[2.106,1.041,-H],[2.106,-.373,-H]]){
   const guard=alternate('revet27',x,z,a,a===0?.987:.814,0xf7e3ca,'oak',1.587)
   guard.q.box.strike='sandbag'
   shields.push(guard.q)
 }
 const linen=alternate('wardlinen27',-2.164,.576,H,.843)
 const boxkit=alternate('woundcase27',-1.477,2.196,PI,.643)
 const medic=alternate('railbox28',1.602,-2.185,0,.763)
 const diary=attach(medic.q,'shiftbook29',1.624,medic.q.box.max.y+.003,-2.087,-.39)
 const screens=[]
 const patient={slot:227,name:'站场搬运工',cot,shields,screens,shelter:p,quilt:quilt27(site,227,cot)}
 // Ghosts of the desk trestles and a few scraps remain in daylight.
 const left=[]
 for(const s of [-1,1]){
    for(const a of [-1,1])for(let j=0;j<4;j++){
       left.push(box('oak',s*1.366+a*.289,.045,-.401+j*.576,.108,.003,.177,0xceb488,null))
    }
    for(let j=0;j<8;j++){
      const x=s*(.837+.979*Math.abs(Math.cos(j*3.171+.134*s)))
      const z=.37+.969*Math.sin(4.231*j+.775*s)
      left.push(box('paper',x,.047+.001*j,z,.223,.003,.158,j%2?0xc9b581:0xe7d7bb,null,0,j*1.04))
      if(j%2)for(let i=0;i<3;i++)left.push(box('oak',x-.037+.034*i,.049+.001*j,z,.004,.001,.064,0x614534,null))
    }
 }
 left.push(attach(null,'shiftbook29',.937,.051,-1.079,.57))
 const slates=[first]
 for(const text of [
      ['救護名冊','西哨　已轉出','東床　搬運班','請留一副擔架','燈下莫高聲'],
      ['識字班','　　','　　　','　　　　','　'],
      ['識字班',' ','山　☾',' ','往山口走']
 ]){
    const art=chalk({site},text)
    slates.push(site.fabric.add('plane',art,first.matrix,0xffffff,q))
 }
 // No duplicate loose blackboard when its frame falls in battle.
 const fixed=q.records.filter(r=>!slates.includes(r))
 const visits=site.school29={p,base,parents,patient,second,linen,boxkit,left,slates,day:-1}
 site.changeSchool29=(chapter=0,read=false)=>{
   const day=chapter<4?0:chapter<8?1:read?3:2
   if(visits.day===day&&visits.epoch===site.epoch19)return
   const previous=visits.day,ward=day===1,old=day>=2
   visits.day=day;visits.epoch=site.epoch19
   const frame=site.fabric
   function visible(item,on){
     if(item.broken||item.air)return
     item.absent28=!on;item.box.disabled=!on
     for(const r of item.records)frame.toggle(r,on)
   }
   for(const item of base)visible(item,day===0)
   for(const item of parents)visible(item,ward)
   for(const record of left)frame.toggle(record,old)
   if(!q.broken){
      q.records=[...fixed,slates[day]]
      for(const [i,r]of slates.entries())frame.toggle(r,i===day)
   }else for(const [i,r]of slates.entries())if(!q.records.includes(r))frame.toggle(r,false)
   site.ward27=ward?patient:null
   frame.flush()
   if(previous!==day||site.damage){
      site.changed28=(site.changed28||0)+1
      site.area.grid19?.rebuild()
      if(site.damage){p.open19=true;site.relight19?.(p)}
   }
 }
}
