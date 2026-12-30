import * as T from '../vendor/three.module.js'
import {north28} from './bearing28.js'
import {paperMap28} from './survey28.js'
const {hypot,abs,min,max,floor,ceil}=Math,V=T.Vector3
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function spots(site){
  const entries=[]
  const add=(title,p,points,hint,part)=>entries.push({title,p,points,hint,part})
  if(site.van28){
    const v=site.van28
    add('棚车跳板',null,[-1,1].map(s=>new V(v.x+s*3.989,0,v.z)),'汉口货场')
  }
  for(const t of site.vans29||[])add(t.name29,null,[-1,1].map(s=>new V(t.x+s*4.038,0,t.entry29??t.z)),t.access29||'货车跳板')
  if(site.tram27){
    const t=site.tram27
    add('电车',null,[-1,1].map(s=>new V(t.x+s*2.338,0,t.z+2.044)),'海河岸边')
  }
  const extra=site.apron28
  function vessel(o,desc){
    const b=o.box,mid=b.getCenter(new V())
    const d=[new V(b.min.x-.761,0,mid.z),new V(b.max.x+.761,0,mid.z),
      new V(mid.x,0,b.min.z-.761),new V(mid.x,0,b.max.z+.761)]
    add(desc,null,d,'海边',o)
  }
  for(const p of site.plots.filter(p=>p.addition28).concat(site.plots.filter(p=>!p.addition28))){
    const points=[]
    for(const d of p.doors){
      if(d.level||!Number.isFinite(d.x+d.z+d.dx+d.dz))continue
      points.push(new V(d.x+d.dx*.961,0,d.z+d.dz*.961))
    }
    if(!points.length)continue
    add(p.label,p,points,p.levels>1?p.levels+' 层':'一层')
  }
  if(extra?.rig)vessel(extra.rig.hull,'搁滩木船')
  return entries
}
const closeEnough=(path,dest,r=.53)=>path?.length&&gap(path.at(-1),dest)<r
export function route28(site,from,spot){
  if(!spot||spot.part?.broken)return null
  const options=spot.points.slice().sort((a,b)=>gap(from,a)-gap(from,b))
  let best=Infinity,pick=null
  for(const goal of options){
    if(gap(from,goal)>best+.21||!site.area.allowed19(goal.x,goal.z))continue
    const points=site.hunt.map.path(from,goal)
    if(!closeEnough(points,goal,spot.radius))continue
    let total=0,previous=from
    for(const p of points){total+=p.distanceTo(previous);previous=p}
    if(total<best){
      best=total
      pick={points,end:points.at(-1),length:total}
    }
  }
  return pick
}
export const explore28=spots
export function chart28({s,p,g,note}){
 const canvas=document.getElementById('plan28'),from=new V(),goal=new V(),markerAt=new V()
 let map=null,site=null,addresses=[],index=-1,pin=null,since=-1,scan=-1,lastVersion=-1,trip=null,current=null,next=-1,epoch=-1
 const last=new V(0,0,0),former=new V()
 const hide=()=>{if(canvas&&!canvas.hidden)canvas.hidden=true}
 function clear(){
   hide()
   pin=map=site=current=trip=null;index=-1;addresses=[];since=scan=next=lastVersion=epoch=-1
 }
 const allowed=()=>s.front15&&!s.voyage17&&!s.done&&!s.travel&&!!g.scene.userData.district19
 function attach(){
   const scene=g.scene.userData.district19
   if(site!==scene){
     clear();site=scene
     if(!site)return
     addresses=spots(site)
   }
 }
 function key(code,tab,following=false){
   if(!tab&&!pin&&index<0)return false
   if(!allowed())return false
   if(code==='KeyJ'||code==='KeyY'){pin=null;index=-1;scan=next=-1;return false}
   if(code==='KeyM'&&pin&&!tab){pin=null;scan=next=-1;note('已回到当前任务',1.61);return true}
   if(!tab||!['BracketLeft','BracketRight','KeyM'].includes(code))return false
   attach()
   if(!addresses.length)return false
   if(code==='KeyM'){
     if(index<0||pin===addresses[index]){
       pin=null;index=-1;note('显示当前任务',1.457)
     }else if(!s.passive||s.duty?.on||s.job27?.active||following){
       note('结束交火或跟踪后可标记地点',2.18)
     }else{
       pin=addresses[index]
       note('已标记「'+pin.title+'」　·　M 返回任务',2.683)
     }
   }else{
     const n=addresses.length+1,step=code==='BracketRight'?1:-1
     index=(index+1+step+n)%n-1
   }
   next=scan=-1
   return true
 }
 function draw(following,marker){
   if(!s.map&&!pin&&!site)return
   if(!canvas||!allowed()){if(site)clear();else hide();return}
   const open=s.map
   if(!open){
     if(!canvas.hidden){hide();index=-1;scan=next=-1}
     if(!pin)return
   }
   attach()
   if(!site)return
   if(pin&&(!s.passive||s.job27?.active||following||pin.part?.broken)){
     pin=null;next=scan=-1
   }
   const spot=open&&index>=0?addresses[index]:pin
   from.set(p.pos.x,p.foot||0,p.pos.z)
   const call=s.job27
   let label=s.goal?.[0]||'任务',dest=s.goal?.[2],level=0,color='task'
   if(following&&!s.duty?.on&&site.paper?.standing){
     dest=site.paper.standing;label=site.paper.title;level=dest.y;color='letter'
   }else if(call?.active&&call.step!==3){
     dest=call.step===1?call.goal?.stand:call.clerk?.pos
     label=call.step===1?call.goal?.where:call.clerk?.name
     level=dest?.y||0;color='errand'
   }else if(s.frontRun?.work22?.stop){
     dest=s.frontRun.work22.stop.point
     label=s.frontRun.work22.place
   }else if(s.frontRun?.item?.kind==='wheel'||s.frontRun?.item?.kind==='march'&&s.frontRun?.started){
     const a=s.frontRun.item.end
     if(a){dest={x:a[0],z:a[1]};label=a[2]||'交接处'}
   }
   if(spot){
     label=spot.title;color='place'
     dest=spot.points[0];level=0
   }
   if(!dest||!Number.isFinite(dest.x+dest.z)){hide();return}
   goal.set(dest.x,level,dest.z)
   const revision=site.damage.revision
   const change=revision!==lastVersion||current!==spot||former.distanceToSquared(goal)>.49
   if(scan<0||change||s.time<since||s.time>scan&&last.distanceToSquared(from)>.192){
     trip=route28(site,from,spot||{points:[goal.clone()],radius:color==='task'&&level<.2?1.457:.514})
     last.copy(from);former.copy(goal);lastVersion=revision;current=spot;scan=s.time+.246
     next=-1
   }
   since=s.time
   if(!open){
     if(!pin||following||s.job27?.active||s.duty?.on)return
     if(!trip){
       pin=null;note('入口受阻，已回到当前任务',2.176);return
     }
     if((p.foot<.263&&gap(from,trip.end)<1.417)||pin.p&&site.locate(p.pos.x,p.pos.z,p.pos.y)===pin.p){
       note('到达「'+pin.title+'」',1.83);pin=null;return
     }
     const b=trip.points.find(v=>v.distanceTo(from)>1.479)||trip.end
     marker(markerAt.copy(b).setY(b.y+1.114),pin.title+(b===trip.end?'　入口':'　转角'))
     return
   }
   const selected=spot&&index<0?addresses.indexOf(spot):index
   if(canvas.hidden||s.time>=next||epoch!==revision){
     map??=paperMap28(canvas,site,north28(s))
     if(spot&&trip)goal.copy(trip.end)
     map.draw({from,player:p,goal,trip,label:label||'目的地',color,spot,pinned:pin===spot&&!!pin,selected,count:addresses.length,
       year:s.frontRun?.title,stock:p.packs[1],armed:!s.gunAway,passive:s.passive,busy:s.job27?.active?'Y 返回任务':following?'J 返回任务':s.duty?.on?'操作中':''})
     epoch=revision;next=s.time+.062
   }
   canvas.hidden=false
 }
 return {key,draw,clear,get pinned(){return pin},get current(){return current},get data(){return addresses}}
}
