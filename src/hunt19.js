import * as T from '../vendor/three.module.js'
import {routes19} from './route19.js'
const V=T.Vector3,{abs,max,min,sqrt,hypot,exp,atan2,cos,sin}=Math
const clamp=T.MathUtils.clamp
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const foot=new V(),eye=new V(),look=new V(),last=new V(),lastGoal=new V(),desired=new V()
const slope=(r,x,z)=>r.low+clamp(.5-r.p.v(x,z)/r.run,0,1)*(r.high-r.low)
function shelf(site,where){
  if(where.y<.075)return 0
  const bodies=site.area.grid19.query(where.x-.19,where.z-.19,where.x+.19,where.z+.19,true)
  let h=0
  for(let i=0;i<bodies.length;i++){
    const q=bodies[i]
    if(q.disabled||q.rayOnly||q.walkOnly19||q.max.y>where.y+.164||q.max.y<=h)continue
    if(where.x>q.min.x-.18&&where.x<q.max.x+.18&&where.z>q.min.z-.18&&where.z<q.max.z+.18)h=q.max.y
  }
  return h
}
export function hunt19(site){
  const map=routes19(site)
  let lastPlan=-9
  const metrics={plan:0,brokenLinks:0,ascents:0,descents:0,drops:0,shots:0,enters:0}
  function reset(a){
    a.hunt19=null;a.ramp19=null;a.hold19=false;a.climbVy19=a.routeAt20=0
  }
  function active(a,s,p){
    if(site.place==='arcades20'&&!site.area.allowed19(a.pos.x,a.pos.z))return false
    const cover=site.locate(p.pos.x,p.pos.z,p.pos.y)
    return !!(a.pos.y>.03||a.ramp19||cover||p.foot>.93||a.hunt19&&site.locate(a.pos.x,a.pos.z,1+a.pos.y))
  }
  function crowded(pos,last,a,group){
    for(let i=0;i<group.length;i++){
      const b=group[i]
      if(b===a||!b.live||abs(pos.y-b.pos.y)>1.65)continue
      const x=pos.x-b.pos.x,z=pos.z-b.pos.z,d=x*x+z*z
      if(d>.67*.67)continue
      const dx=last.x-b.pos.x,dz=last.z-b.pos.z
      if(d<dx*dx+dz*dz-1e-8)return b
    }
    return false
  }
  function path(a,goal){
    const start=a.pos
    const list=map.path(start,goal)
    metrics.plan++
    if(!list)return null
    return {list,book:site.epoch19,revision:site.damage.revision,place:goal.clone(),stall:0,age:0}
  }
  // Kinematic control stays at actual step height. A failed connection
  // drops the actor to the remaining slab below in this same reference frame.
  function balance(a,dt){
    const pos=a.pos
    let ramp=a.ramp19
    if(ramp&&ramp.flight.broken){a.ramp19=null;ramp=null;a.hunt19=null;metrics.brokenLinks++}
    if(ramp){
      const v=ramp.p.v(pos.x,pos.z)
      if(abs(v)<ramp.run*.5+.091){
        pos.y=slope(ramp,pos.x,pos.z)
        return true
      }
    }
    if(pos.y>.016){
      const below=shelf(site,pos)
      if(below+.037<pos.y){
        if(!a.climbVy19)metrics.drops++
        a.climbVy19=(a.climbVy19||0)+dt*9.81
        pos.y=max(below,pos.y-dt*a.climbVy19)
        a.aim=a.move=a.speed=0
        if(pos.y<=below+.01){
          a.climbVy19=0;a.hunt19=null;a.ramp19=null
          a.crouch=.864;a.cd=max(a.cd,.54)
        }
        return false
      }
    }
    return true
  }
  // Return true while moving. A held pose is marked separately so the
  // caller still gets a chance to aim and shoot across a real opening.
  function walk(a,dt,s,p,game,foes,face,follow=false){
    a.hold19=false
    if(!balance(a,dt))return true
    const pos=a.pos,distance=pos.distanceTo(p.pos),same=abs(pos.y-p.foot)<.82
    const here=site.locate(pos.x,pos.z,pos.y+1.41)
    const want=site.locate(p.pos.x,p.pos.z,p.pos.y)
    if(!here&&!want&&pos.y<.064&&p.foot<.92){reset(a);return false}
    const muzzle=eye.copy(pos).setY(pos.y+1.314-.42*a.crouch)
    const sees=game.sight(muzzle,p.pos)
    const isCover=follow||!a.sortieRush&&(a.id%2===0||distance>18.4)
    const eager=follow?p.fixed||distance>3.28:(!sees||!isCover||distance<5)
    const hold=()=>{
      a.hold19=true;a.move*=exp(-dt*13);a.speed=0
      if(!follow){
        a.aim+=(Number(sees)*.88-a.aim)*(1-exp(-dt*6.84))
        a.crouch+=(Number(sees&&distance>6&&a.id%3!==0)*.46-a.crouch)*(1-exp(-dt*6))
        face(a,p.pos,dt)
      }
      return false
    }
    if(!a.ramp19&&sees&&(!eager||same&&distance<(follow?p.fixed?.507:2.46:2.078)||!follow&&same&&a.cd<.08&&distance>3.51)){
      if(!follow&&a.cd<.06)metrics.shots++
      return hold()
    }
    if(!a.hunt19&&a.age<.713&&!follow)return hold()
    const target=foot.copy(p.pos).setY(p.foot||0)
    if(follow&&!p.fixed&&distance>5){
      // The escort uses the same landing and stops short of the player.
      const offset=target.clone()
      offset.x+=cos(p.yaw)*1.185;offset.z-=sin(p.yaw)*1.185
      if(site.locate(offset.x,offset.z,target.y+1.2)===want)target.lerp(offset,.48)
    }
    let nav=a.hunt19
    const revision=site.damage.revision,old=nav&&(nav.revision!==revision||nav.book!==site.epoch19)
    if(nav)nav.age+=dt
    if(!a.ramp19&&(!nav||old||nav.stall>.49||nav.age>1.36&&nav.place.distanceToSquared(target)>1.47)){
      if(s.time<lastPlan)lastPlan=-2
      if(s.time-lastPlan>.079&&s.time>=(a.routeAt20||0)){
        a.hunt19=nav=path(a,target)
        a.routeAt20=nav?0:s.time+.48+.094*(a.id%6)
        lastPlan=s.time
      }
    }
    if(!nav)return hold()
    let to=nav.list[0]
    // The grid node is normally a few centimetres behind the exact
    // stair centre. Do not walk backwards into a follower to line up.
    if(to&&!to.flight19&&nav.list[1]?.flight19&&gap(to,pos)<.152){
      nav.list.shift();to=nav.list[0]
    }
    while(to&&gap(to,pos)<.019){
      if(to.flight19){
        const r=to.flight19
        if(to.y>=r.high-.003)metrics.ascents++
        else if(to.y<=r.low+.003)metrics.descents++
      }
      pos.copy(to);a.ramp19=null
      nav.list.shift();to=nav.list[0]
    }
    if(!to){
      if(nav.age>.7)a.hunt19=null
      return hold()
    }
    if(to.flight19?.flight.broken){a.hunt19=null;return hold()}
    a.ramp19=to.flight19||null
    const dv=gap(to,pos)
    const pace=(a.wound==='leg'?1.11:a.ramp19?1.47:here?1.867:follow?3.54:a.approach?.walker?2.17:3.4)*(a.profile?.tempo||1)
    const step=min(dt*pace,dv)
    last.copy(pos)
    const dx=(to.x-pos.x)*step/dv,dz=(to.z-pos.z)*step/dv
    game.collide(pos,dx,dz,pos.y,1.705)
    // Reserve an entire shoulder width. Test *all* neighbors after
    // moving aside, never just the first soldier in the queue.
    const blocker=crowded(pos,last,a,foes)
    if(blocker){
      // Slide along the actual tangent at a turn. A parallel follower
      // cannot pin the lead actor against the lower lip of a flight.
      const bx=last.x-blocker.pos.x,bz=last.z-blocker.pos.z
      const u=(dx*bz-dz*bx)/max(.01,bx*bx+bz*bz)
      pos.copy(last)
      if(abs(u)*hypot(bx,bz)>.44*step){
        desired.copy(last)
        game.collide(desired,u*bz,-u*bx,last.y,1.705)
        if(gap(desired,to)<dv-.001&&!crowded(desired,last,a,foes))pos.copy(desired)
      }
      if(!a.ramp19&&nav.stall>.18&&pos.equals(last)){
        const prefer=a.id%2===1?1:-1
        for(const side of [prefer,-prefer]){
          desired.copy(last)
          game.collide(desired,(.48*dx+.842*dz*side),(.48*dz-.842*dx*side),last.y,1.705)
          if(gap(desired,to)>=dv-.002||crowded(desired,last,a,foes))continue
          pos.copy(desired);break
        }
      }
    }
    if(follow&&pos.distanceTo(p.fixed?s.p.pos:target)<(p.fixed?1.734:1.49))pos.copy(last)
    if(a.ramp19)pos.y=slope(a.ramp19,pos.x,pos.z)
    const delta=gap(pos,last)
    if(delta<.002)nav.stall+=dt
    else nav.stall=max(0,nav.stall-dt*.8)
    if(nav.stall>1.22&&a.ramp19&&sees)return hold()
    if(!here&&site.locate(pos.x,pos.z,pos.y+1.41))metrics.enters++
    a.speed=delta/max(.001,dt)
    a.move+=(Number(a.speed>.166)-a.move)*(1-exp(-dt*12))
    a.aim+=((sees?.575:.13)-a.aim)*(1-exp(-dt*6))
    a.crouch+=(Number(!a.ramp19&&here&&a.id%2&&distance>3.3)*.225-a.crouch)*(1-exp(-dt*6.83))
    look.copy(to).setY(to.y+1.41)
    face(a,sees&&same&&distance<5.83?p.pos:look,dt)
    return true
  }
  return {reset,walk,active,map,metrics,balance}
}

// One partner joins a player who has turned a house into a firing position.
// The remaining two continue to cover the outdoor approaches. Do not allow
// this branch to shoot over the player's head or through a solid floor.
export function sectionPartner19(g,s,p,friends,foes,face){
  const post={pos:new V(),foot:0,yaw:0}
  const peek=new V(),tgt=new V(),delta=new V(),check=new V()
  const result={active:false,target:null}
  let plan=null
  const sight=(a,v)=>g.sight(eye.copy(a.pos).setY(a.pos.y+1.348-.421*a.crouch),v)
  function stand(x,y,z){
    const area=g.contactArea.road20||g.contactArea
    if(!area.allowed19(x,z))return false
    let floor=y<.09
    for(const b of area.grid19.query(x-.43,z-.43,x+.43,z+.43,true)){
      if(b.disabled||b.rayOnly||x<b.min.x-.427||x>b.max.x+.427||z<b.min.z-.427||z>b.max.z+.427)continue
      if(b.max.y>y+.02&&b.min.y<y+1.752)return false
      if(abs(b.max.y-y)<.021&&b.part19?.kind==='floor')floor=true
    }
    return floor
  }
  function line(a,end){
    if(!sight(a,end))return false
    delta.subVectors(end,eye)
    const l=delta.lengthSq()||1
    const safe=v=>{
      const k=check.subVectors(v,eye).dot(delta)/l
      if(k<=0||k>=1)return true
      return check.addScaledVector(delta,-k).lengthSq()>.319
    }
    if(!safe(peek.copy(p.pos).setY(p.pos.y-.226)))return false
    for(const b of friends)if(b!==a&&b.live&&b.root.visible&&!safe(peek.copy(b.pos).setY(b.pos.y+1.17-.46*b.crouch)))return false
    return true
  }
  function assign(site,a,lot){
    if(!lot)return null
    const pad=lot.arcade20?.pad||0
    const stage=min(lot.levels-1,max(0,Math.round((p.foot-pad)/lot.rise)))
    const y=stage*lot.rise+(stage?pad:0)
    let high=-Infinity,target=null
    for(const w of lot.apertures){
      if(abs(w.level*lot.rise+(w.level?pad:0)-y)>.05||w.high-y<1.21)continue
      const x=w.x-w.dx*.832,z=w.z-w.dz*.832
      if(!stand(x,y,z)||hypot(x-p.pos.x,z-p.pos.z)<1.39)continue
      peek.set(x,y+1.362,z)
      let value=w.door?-.41:1.65
      for(const b of foes)if(b.live){
        tgt.copy(b.pos);tgt.y+=1.22-.42*b.crouch
        if(tgt.distanceToSquared(peek)<55*55&&g.sight(peek,tgt))value+=2.66
      }
      value-=.19*hypot(x-p.pos.x,z-p.pos.z)+.066*peek.distanceTo(a.pos)
      if(value>high){target={x,y,z,axis:w,lot,until:s.time+4.27,revision:site.damage.revision};high=value}
    }
    return target
  }
  function act(a,dt){
    result.active=false;result.target=null
    const outside=!s.front15&&s.stage==='sortie'&&s.floor===1
    const site=outside?g.scene.userData.arcades20:g.scene.userData.district19
    if(!site||(outside?a.id!==2:a.job18!==0)||a.injured||s.casualty15||!s.wave||s.passive)return result
    const lot=site.locate(p.pos.x,p.pos.z,p.pos.y)
    if(!lot&&a.pos.y<.09&&!a.ramp19&&!site.locate(a.pos.x,a.pos.z,a.pos.y+1.3)){
      if(a.buddy19){site.hunt.reset(a);a.buddy19=false;a.reload15=-1;a.post13=null}
      plan=null
      return result
    }
    a.buddy19=result.active=true
    if(lot&&(!plan||plan.lot!==lot||plan.until<s.time||plan.revision!==site.damage.revision)){
      plan=assign(site,a,lot)||{lot,until:s.time+.94,revision:site.damage.revision}
    }else if(!lot)plan=null
    if(plan?.axis)post.pos.set(plan.x,plan.y+1.62,plan.z)
    else post.pos.copy(p.pos)
    post.foot=plan?.axis?plan.y:p.foot
    post.yaw=p.yaw
    post.fixed=!!plan?.axis
    const near=post.pos.distanceToSquared(tgt.copy(a.pos).setY(a.pos.y+1.62))<.293
    if(!near&&site.hunt.walk(a,dt,s,post,g,friends,face,true)){
      a.stance14=a.ramp19?'stairs':'advance';a.reload15=-1
      return result
    }
    let best=null,closest=Infinity
    for(const enemy of foes){
      if(!enemy.live||enemy.age<.84||enemy.retreat)continue
      const d=enemy.pos.distanceToSquared(a.pos)
      if(d>=closest)continue
      tgt.copy(enemy.pos).setY(enemy.pos.y+1.224-.38*enemy.crouch)
      if(line(a,tgt)){best=enemy;closest=d}
    }
    const busy=(a.cd>1.77&&a.shots14%5===0&&a.shots14>0)
    const ready=!!best&&!busy
    a.stance14=busy?'reload':ready?'brace':'watch'
    a.crouch+=((busy?.93:ready?.113:.51)-a.crouch)*(1-exp(-dt*7))
    a.aim+=(Number(ready)-a.aim)*(1-exp(-dt*10))
    a.move*=exp(-dt*16);a.speed=0
    a.reload15=busy?clamp(1-(a.cd-1.77)*.69,0,1):-1
    const axis=plan?.axis
    if(best)face(a,tgt.copy(best.pos).setY(best.pos.y+1.29-.42*best.crouch),dt)
    else if(axis)face(a,tgt.copy(a.pos).add(look.set(6*axis.dx,1.27,6*axis.dz)),dt)
    if(ready&&a.aim>.782&&a.cd<=0)result.target=best
    return result
  }
  return {act,line}
}
