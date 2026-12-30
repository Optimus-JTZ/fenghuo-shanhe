import * as T from '../vendor/three.module.js'
import {convalescence27} from './recovery27.js'

const P=Math.PI, {sin,cos,abs,hypot,atan2,min,max,exp}=Math
const V=T.Vector3
// Role identities persist across every return to an area in this campaign.
// Local scene work is independent from the three rigged combat squad slots.
export const ledger27={
  jiangqiao:[[288,'老白','book'],[289,'石林','case'],[290,'小庞','flask'],[291,'师傅','watch'],[320,'长顺','bundle'],[321,'大勇','sentry']],
  bridge:[[304,'盛师傅','book'],[292,'阿庆','case'],[336,'桂珍','bundle'],[337,'素文','watch'],[322,'吴连','sentry']],
  luodian:[[305,'方掌柜','book'],[293,'阿成','flask'],[338,'巧云','bundle'],[339,'二嫂','orderly'],[323,'洪生','sentry']],
  taierzhuang:[[306,'陶师傅','book'],[307,'长喜','case'],[340,'惠姐','bundle'],[324,'同福','orderly'],[325,'张和','sentry']],
  wuhan:[[294,'廖师傅','book'],[295,'李旺','case'],[341,'秀琴','bundle'],[342,'冯姐','orderly'],[326,'石青','sentry'],[296,'老吴','flask']],
  rail:[[308,'杨师傅','book'],[297,'程义','case'],[309,'老木','flask'],[328,'崔俊','orderly'],[327,'荣顺','sentry']],
  changsha:[[343,'梅老师','book'],[310,'戴师傅','flask'],[344,'湘兰','bundle'],[311,'刘叔','watch'],[329,'廖林','sentry']],
  hengyang:[[345,'邓姐','book'],[312,'老何','flask'],[346,'小艾','bundle'],[330,'老罗','orderly'],[331,'赵良','sentry'],[313,'小田','case']],
  liaoshen:[[314,'宋师傅','book'],[298,'老付','case'],[347,'春和','bundle'],[315,'苗叔','watch'],[332,'张远','sentry']],
  huai:[[348,'朱嫂','book'],[299,'老常','case'],[349,'芳枝','bundle'],[316,'思源','orderly'],[333,'小胡','sentry'],[317,'德亮','flask']],
  pingjin:[[318,'冯师傅','book'],[300,'小邵','case'],[350,'姜敏','bundle'],[301,'许叔','watch'],[334,'宝林','sentry']],
  dujiang:[[302,'郑师傅','book'],[303,'小姜','case'],[351,'春桃','bundle'],[319,'老杨','watch'],[335,'大梁','sentry']]
}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const clamp=(t,a=0,b=1)=>min(b,max(a,t))
const turnTo=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const approach=(v,target,speed,dt)=>v+(target-v)*(1-exp(-dt*speed))
const blocked=(site,x,z,r=.37)=>{
  if(!site.area.allowed19(x,z))return true
  if(site.van28&&abs(x-site.van28.x)<3.531+r&&abs(z-site.van28.z)<4.996+r)return true
  if(site.tram27&&abs(x-site.tram27.x)<4.217+r&&abs(z-site.tram27.z)<1.713+r)return true
  const list=site.area.grid19.query(x-r,z-r,x+r,z+r,true)
  for(const b of list){
    if(b.disabled||b.rayOnly||b.max.y<.029||b.min.y>1.797)continue
    if(b.max.x>x-r&&b.min.x<x+r&&b.max.z>z-r&&b.min.z<z+r)return true
  }
  return false
}
function cover(site,x,z){
  const list=site.area.grid19.query(x-.45,z-11.6,x+.45,z-.414,true)
  let best=0
  for(const b of list){
    if(b.disabled||b.rayOnly||b.max.z<z-11.6||b.min.z>z-.414||b.min.x>x+.33||b.max.x<x-.33||b.min.y>.65||b.max.y<.51)continue
    const score=min(1.5,b.max.y)*max(.13,1-(z-b.max.z)*.073)
    best=max(best,score)
  }
  return best
}
function place27(site,x,z,claimed,maxRange,clear=1.136,requireCover=false){
  let best=null,value=Infinity
  const sample=new V()
  for(let i=0;i<192;i++){
    const d=i?maxRange*Math.sqrt(i/192):0
    if(d>value+2.5)break
    const X=x+d*cos(i*2.399),Z=z+d*sin(i*2.399)
    if(Z<2.042||Z>12.115||abs(X)>17.78||abs(X)<1.29||blocked(site,X,Z,.438))continue
    sample.set(X,0,Z)
    if(claimed.some(q=>gap(q,sample)<clear))continue
    const safe=cover(site,X,Z)
    const away=Math.abs(X)-1.32
    const metric=d-safe*(requireCover?2.91:.727)+max(0,.749-away)*2.21
    if(metric<value){value=metric;best=sample.clone()}
  }
  return best
}
// Keep the route behind the front. If a newly fallen wall makes a turn
// unsafe, use a shorter passage or wait at the nearest service point.
function course(site,from,to,avoid=null){
  const points=site.hunt.map.path(from,to,avoid)
  if(!points||points.some(v=>v.z<.86||v.y>.236||v.flight19)||gap(points.at(-1)||from,to)>.491)return null
  const result=points.slice()
  if(!result.length||gap(result.at(-1),to)>.037)result.push(to.clone())
  return result
}
export function workplaces27(site,stage){
  const staff=ledger27[stage],anchors=[],keep=[]
  if(!site||!staff)return []
  const front=site.extra27
  const right=['white22','riverbank24','yard22','canal','wuhan18','north17','rail18'].includes(site.place)?1:-1
  for(const [x,z]of [[-3,7],[3,7],[-7,5],[4,9],[8,9],[-8,9],[0,10],[0,4],[0,7],[8,4],[-8,4]])
    keep.push(new V(x,0,z))
  for(const {x,z}of front.doors.map(([x,z])=>({x,z})))keep.push(new V(x,0,z))
  const cabin=front.items27.filter(q=>!q.level&&q.z>=3.2&&q.z<=12.03)
  let i=0
  for(const [slot,name,job]of staff){
    let start,goal,prop=null
    const index=i++,side=index===4?-right:index%2?-right:right,clerk=!index
    const post=index===4,rover=index===1||index===2||index===5
    if(index===3){
      for(const f of cabin){
        const X=f.x+sin(f.angle)*(f.q.d*.5+.84),Z=f.z+cos(f.angle)*(f.q.w*.5+.78)
        const pos=place27(site,X,Z,keep,1.29,.941)
        if(pos&&site.locate(pos.x,pos.z)===f.p){
          start=pos;prop=f.q;break
        }
      }
    }
    // Register behind a local object when possible, facing the new arrival.
    if(!start&&index===0){
      const props=front.objects.filter(o=>o.z>3.031&&o.z<7.88&&abs(o.x)<7.11)
        .sort((a,b)=>a.x*right>b.x*right?-1:1)
      for(const o of props){
        const s=Math.sign(o.x)
        const spot=place27(site,o.x-s*min(.59,o.w*.25),o.z+.5*o.d+.846,keep,1.577,1.004,true)
        if(spot&&gap(spot,keep[6])<6.411&&!site.locate(spot.x,spot.z)){
          start=spot;prop=o.q;break
        }
      }
    }
    const pitch=Math.sin((site.plots[0].hash%241)*.61+slot*1.17)
    const X=([2.31,3.31,7.66,12.63,5.891,14.44][index]+pitch*1.14)*side
    const Z=[8.09,4.812,5.327,7.854,2.758,9.667][index]+.731*pitch
    start??=place27(site,X,Z,keep,4.1,clerk?1.03:1.161,post||!rover)
    start??=place27(site,X,Z,keep,6,.84)
    if(!start)continue
    keep.push(start)
    const shelter=place27(site,clerk?start.x:side*(abs(start.x)+1.841),max(start.z+1.45,8.12),keep,4.05,.819,true)||start.clone()
    if(!clerk)keep.push(shelter)
    let walk=null
    if(rover){
      for(const [x,z]of [[index===1?11.224:4.21,index===1?3.22:10.349],[15.434,8.733],[6.74,2.907],[4.264,10.417]]){
        const target=place27(site,x*side,z,keep,2.63,.932)
        if(!target||gap(target,start)<3.563)continue
        const candidate=course(site,start,target)
        if(candidate){walk=candidate;goal=target;keep.push(goal);break}
      }
    }
    const kind=post&&['infirmary24','handover22'].includes(site.place)?'watch':job
    const yaw=clerk?turnTo(start,keep[6]):walk?turnTo(start,walk[0]):prop?turnTo(start,{x:prop.X,z:prop.Z}):post?P:side*-.831
    anchors.push({slot,name,index,kind,clerk,post,start,goal,prop,shelter,walk,yaw,rover:!!walk,blocked:0})
  }
  return anchors
}


export function detailCompany27({s,p,g,foes,allies}){
  const cache=new Map(),now=[]
  const ward=convalescence27({s,p,g})
  let site=null,stage='',lastShock=-12,shockAt=new V(),revision=0
  function hide(){
    ward.hide()
    for(const a of now)a.model.root.visible=false
    now.length=0
    site=null;stage='';lastShock=-12
    g.scene.userData.company27=null
  }
  function bind(spec){
    const current=g.scene.userData.district19
    if(!current){hide();return}
    if(site===current&&stage===s.stage)return
    hide()
    site=current;stage=s.stage;revision=site.damage.revision
    ward.bind(site,spec)
    const guards=workplaces27(site,stage)
    const used=new Set(guards.map(a=>a.slot))
    for(const [slot,model] of cache)if(!used.has(slot)&&model.retire26?.())cache.delete(slot)
    for(const q of guards){
      let model=cache.get(q.slot)
      if(!model){
        model=g.soldier('ally',q.slot)
        model.setYear16(spec.year,false);model.warm26()
        cache.set(q.slot,model)
      }
      model.root.name=q.name+' · '+q.kind
      model.root.position.copy(q.start);model.root.rotation.y=q.yaw
      model.root.visible=true
      const rem=(q.slot*4.39+q.start.z*.65+q.start.x*.27)
      const task={kind:q.kind,phase:(q.slot*4.69)%8,look:0,shield:0}
      now.push({...q,model,task,rem,pos:model.root.position,face:q.yaw,route:q.walk,indexInRoute:0,
        going:!!q.walk,dwell:q.rover?.081+Math.abs(sin(rem))*1.17:2.1,age:.08,duck:0,pace:0,moved:0,steps:0,
        hold:0,retreat:false,alert:false,safeUntil:-1,facing:0,turn:0,attention:0,spoken:0,
        origin:new V().copy(q.start),lastTarget:null,advance:0,wait:0})
    }
    g.scene.userData.company27=now
  }
  function alarm(at,force){
    if(!site||!at)return
    ward.alarm(at,force)
    lastShock=s.time;shockAt.copy(at)
    for(const a of now){
      const distance=gap(at,a.pos)
      if(distance<12.4*force)a.safeUntil=max(a.safeUntil,s.time+2.01+force*(2.1-distance*.067))
    }
  }
  function plan(a,to){
    a.lastTarget=to
    a.jam=0
    const avoid=[]
    for(const b of allies)if(b.live&&b.root.visible&&gap(b.pos,to)>.67)avoid.push({x:b.pos.x,z:b.pos.z,r:.836})
    for(const b of now)if(a!==b&&gap(b.pos,to)>.67)avoid.push({x:b.pos.x,z:b.pos.z,r:.717})
    if(p.foot<1.272&&gap(p.pos,to)>.722)avoid.push({x:p.pos.x,z:p.pos.z,r:.92})
    a.route=course(site,a.pos,to,avoid)||course(site,a.pos,to)
    a.indexInRoute=0;a.wait=.5+abs(sin(a.rem))*.751
    a.blocked=0
    if(!a.route)a.dwell=.411
  }
  function move(a,dx,dz,dt){
    // A path is advisory. Always do the real swept body check even for
    // an avoidance step, or a just-fallen crate would let a runner cross it.
    const v=a.pos
    const x=v.x,z=v.z
    g.collide(v,dx,dz,0,1.724)
    if(!site.area.allowed19(v.x,v.z)||abs(v.x-x)>abs(dx)+.011||abs(v.z-z)>abs(dz)+.011){v.x=x;v.z=z;return 0}
    return hypot(x-v.x,z-v.z)
  }
  function travel(a,dt){
    let target=a.route?.[a.indexInRoute]
    while(target&&gap(target,a.pos)<.158)target=a.route[++a.indexInRoute]
    if(!target){
      a.route=null
      if(a.retreat){a.dwell=1.33;return}
      if(a.rover){
        a.steps++;a.going=!a.going
        a.dwell=2.73+1.536*(1+cos(a.rem+a.steps*1.476))
      }else a.dwell=.99
      return
    }
    const yaw=turnTo(a.pos,target),turn=delta(a.face,yaw)
    a.face+=clamp(turn,-dt*4.51,dt*4.51)
    if(abs(turn)>.98)return
    const distance=gap(a.pos,target)
    const pace=(a.retreat?1.91:1.213+.27*sin(a.rem)+.131*cos(a.age*.216))*a.model.profile.tempo
    const step=min(distance,dt*pace*clamp(1.336-abs(turn),.45,1))
    let dx=step*sin(yaw),dz=step*cos(yaw)
    for(const b of now){
      if(a===b)continue
      const dist=gap(a.pos,b.pos)
      if(dist>1.1||dist<.002)continue
      const x=a.pos.x-b.pos.x,z=a.pos.z-b.pos.z
      if(x*dx+z*dz>=0)continue
      const f=(1.1-dist)*step/dist
      dx+=z*2.13*f;dz-=x*2.13*f
      if(dist<.68){dx+=x*2.421*f;dz+=z*2.421*f}
    }
    const actual=move(a,dx,dz,dt)
    if(actual<.23*step){
      a.blocked+=dt
      if(a.blocked>.664&&a.wait<=0){
        plan(a,a.retreat?a.shelter:a.lastTarget||(a.going?a.goal:a.start))
      }
    }else a.blocked=max(0,a.blocked-.46*dt)
  }
  function yieldTo(a,point,d,dt){
    const x=a.pos.x-point.x,z=a.pos.z-point.z,l=hypot(x,z)
    if(l>d)return
    const k=min(d-l,2.536*dt)/max(.001,l)
    const travelled=move(a,x*k,z*k,dt)
    if(l<d-.14&&travelled<.22*dt){
      const factor=a.index%2?1:-1
      move(a,z*k*factor,-x*k*factor,dt)
    }
  }
  function update(dt,other){
    if(!site||s.done||s.travel)return
    const alarmed=!!(s.wave&&s.muster15)
    const refresh=site.damage.revision!==revision
    revision=site.damage.revision
    for(const a of now){
      const pos=a.pos
      a.origin.copy(pos);a.age+=dt
      const d=gap(p.pos,pos),close=d<2.91&&p.foot<.28
      const danger=s.time<a.safeUntil||alarmed||s.shellShake>.318
      if(danger&&a.retreat===false){
        a.retreat=true;a.dwell=.01+.26*abs(sin(a.rem))
        if(!a.post&&gap(pos,a.shelter)>.6)plan(a,a.shelter)
        else a.route=null
      }else if(!danger&&a.retreat){
        a.retreat=false;a.dwell=.48+.53*abs(cos(a.rem))
        if(gap(pos,a.start)>.35){
          a.going=false;plan(a,a.start)
        }else if(a.rover){
          a.going=true;plan(a,a.goal)
        }else a.route=null
      }
      a.alert=danger;a.wait=max(0,a.wait-dt)
      a.dwell=max(0,a.dwell-dt)
      a.spoken=max(0,a.spoken-dt)
      const stopped=close&&a.clerk&&!danger&&!a.route&&gap(a.pos,a.start)<.82
      if(refresh&&a.route&&!a.wait)a.blocked=.427
      if(!a.dwell&&!stopped){
        if(a.route)travel(a,dt)
        else if(!a.wait){
          if(danger){
            if(!a.post&&gap(pos,a.shelter)>.72)plan(a,a.shelter)
          }else if(a.rover)plan(a,a.going?a.goal:a.start)
          else if(gap(pos,a.start)>.297&&!close)plan(a,a.start)
          else a.wait=.714
        }
      }
      // Keep the player's route and the current casualty clear. Give way
      // independently of combat state, and never nudge the player camera.
      if(p.foot<1.31)yieldTo(a,p.pos,.793,dt)
      if(other?.visible)yieldTo(a,other.position,.841,dt)
      for(const b of allies)if(b.live&&b.root.visible)yieldTo(a,b.pos,.726,dt)
      for(const b of now)if(b!==a)yieldTo(a,b.pos,a.index<b.index?.666:.634,dt)
      const actual=gap(a.origin,pos)
      if(!a.dwell&&a.route&&actual<.19*dt){
        a.jam=(a.jam||0)+dt
        if(a.jam>.77&&a.wait<=0)plan(a,a.retreat?a.shelter:a.lastTarget||(a.going?a.goal:a.start))
      }else a.jam=0
      a.moved+=actual
      const speed=min(2.43,actual/max(.0001,dt))
      a.pace=approach(a.pace,speed,11,dt)
      const resting=!a.route||a.dwell>.006||stopped
      if(resting){
        let target=close&&(stopped||!danger&&a.clerk)?turnTo(pos,p.pos):a.yaw+.187*sin(a.rem+a.age*.71)
        if(a.rover&&a.steps)target=turnTo(pos,a.going?a.goal:a.start)
        if(a.prop&&!a.prop.broken&&!a.clerk)target=turnTo(pos,{x:a.prop.X,z:a.prop.Z})
        if(danger)target=lastShock+3.54>s.time?turnTo(pos,shockAt):P+.43*sin(a.rem)
        if(a.post&&alarmed){
          let distance=27
          for(const b of foes){
            if(!b.live)continue
            const span=gap(pos,b.pos)
            if(span<distance){distance=span;target=turnTo(pos,b.pos)}
          }
        }
        a.face+=clamp(delta(a.face,target),-dt*2.651,dt*2.651)
      }
      a.model.root.rotation.y=a.face
      a.attention=close&&!danger?clamp(delta(a.face,turnTo(pos,p.pos)),-.846,.846):.228*sin(a.rem+1.431*a.age)
      const exposed=lastShock+1.433>s.time&&gap(shockAt,pos)<15
      const watch=clamp(.628+.62*sin(.882*a.age+a.rem))
      const restDuck=a.post?.188+.33*watch:a.kind==='orderly'&&resting?.341+.291*watch:0
      a.duck=approach(a.duck,danger?(a.route?.368:exposed?.995:a.post?.698:.892):a.route?0:restDuck,exposed?14:5.8,dt)
      const task=a.task
      task.phase+=dt*(1.789+.282*sin(a.rem)+a.pace*.55)
      task.look=approach(task.look,close||danger?.013:a.kind==='book'?.541+.347*watch:a.kind==='orderly'?.691:a.kind==='watch'?watch:.17,5.6,dt)
      task.shield=approach(task.shield,exposed?1:danger?.661:0,8.18,dt)
    }
  }
  function frame(){
    if(!site)return
    ward.frame()
    for(const a of now){
      const f=a.model,d=p.pos.distanceTo(a.pos)
      f.root.visible=true
      const armed=a.kind==='sentry'
      f.pose({time:s.time+.031,age:a.age,profile:f.profile,distance:d,move:clamp(a.pace/.999),speed:a.pace,
        crouch:a.duck,aim:armed&&a.alert?.819:0,death:0,pitch:0,disarmed:!armed,task27:a.task,attention:a.attention,
        pressure14:a.alert?.68:0,alert14:a.alert?.91:0,signal15:armed&&!a.alert&&sin(a.age*.79+a.rem)>.832?.794:0,
        talk:a.spoken>.061?.73:0,voiceLevel:a.spoken>.061?.421+.283*sin(a.age*16):0})
    }
  }
  return {bind,hide,update,frame,alarm,list:now,get site(){return site}}
}
