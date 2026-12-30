import {townStep19} from './spatial19.js'
import {stairSample,STAIR_HEIGHT} from './stair12.js'
// Player origin is at the eye. Keep a second, independent floor coordinate:
// weapon bob, breathing and crouch interpolation must never change collision.
const gravity=16.7, takeoff=5.18, radius=.305
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const ease=(a,b,s,t)=>a+(b-a)*(1-Math.exp(-s*t))
const inside=(b,p,r)=>p.x>b.min.x-r&&p.x<b.max.x+r&&p.z>b.min.z-r&&p.z<b.max.z+r
export function resetJump(p){
  Object.assign(p,{drop16:false,foot:0,vy:0,grounded:true,airborne:0,land:0,
    jumpRequest:0,jumpLock:0,landAge:5,lastGround:0,launchSpeed:0,ctrl:false,onStairs:false,stairBias:0})
}
export function jumpControl(p,dt,game,dx,dz,locked,sound,story=null,changeFloor=null){
  const body=1.77-.578*p.crouch
  let steps=Math.max(1,Math.ceil(dt*120))
  const h=dt/steps
  for(let k=0;k<steps;k++){
    const area=game.contactArea
    const insideRoad=!!(area.road20&&p.pos.z<.08&&(p.pos.z< -34.55||Math.abs(p.pos.x)>22.43))
    const local=insideRoad?area.road20:area,grid=local.grid19
    const deck=story?.floor||0,oldZ=p.pos.z
    const stairs=deck&&!grid&&Math.abs(p.pos.x)>25.8&&oldZ>21.78&&oldZ<32.22
    p.landAge+=h;p.jumpLock=Math.max(0,p.jumpLock-h)
    if(p.jumpRequest>0){
      if(locked)p.jumpRequest=0
      else if(p.jumpLock<=0&&(p.grounded||p.lastGround<.076)){
        p.jumpRequest=0;p.duck=false
        p.jumpLock=.296;p.grounded=false;p.lastGround=1
        p.vy=takeoff;p.land=0;p.landAge=5
        sound.play('takeoff',0,.67)
      }
    }
    p.jumpRequest=Math.max(0,p.jumpRequest-h)
    let prev=p.foot
    const next=prev+p.vy*h-.5*gravity*h*h
    p.vy-=gravity*h
    let feet=stairs||p.drop16?next:Math.max(0,next),top=Infinity
    if(p.vy>0){
      const boxes=grid?grid.query(p.pos.x-.23,p.pos.z-.23,p.pos.x+.23,p.pos.z+.23):area.boxes
      for(const b of boxes){
        if(b.disabled||b.walkOnly19||b.rayOnly&&!b.stair||b.min.y<prev+body-.012||!inside(b,p.pos,.22))continue
        top=Math.min(top,b.min.y)
      }
      if(feet+body>=top){feet=Math.max(stairs?-STAIR_HEIGHT/2:0,top-body-.001);p.vy=0}
    }
    // Once below an opening the shaft walls constrain lateral motion.
    // Above it, even on the upward half of a jump, a running leap may clear
    // the broken edge and land on the same storey.
    if(!p.drop16)game.collide(p.pos,dx/steps,dz/steps,feet,body)
    // A low crate can support a landing. A broken crate must let the
    // character fall, rather than leave an invisible step behind.
    let floor=0
    const shell=game.scene?.userData?.structure15
    const open=deck>1&&!!changeFloor&&shell?.fallAt?.(p.pos)
    if((open&&next<0)||p.drop16){
      p.drop16=true
      feet=next
      floor=-STAIR_HEIGHT
      if(feet< -STAIR_HEIGHT*.5){
        feet+=STAIR_HEIGHT;prev+=STAIR_HEIGHT;p.pos.y+=STAIR_HEIGHT
        changeFloor(deck-1)
        p.drop16=false
        floor=0
      }
    }
    const s=deck&&!grid&&Math.abs(p.pos.x)>25.9&&stairSample(deck,p.pos.x,p.pos.z,oldZ)
    if(s&&s.active){
      const offset=STAIR_HEIGHT*s.delta
      if(offset){
        feet-=offset;prev-=offset;p.pos.y-=offset
        changeFloor(s.next)
      }
      floor=s.nextY
      if(p.grounded&&p.vy<=0&&Math.abs(floor-prev)<.19)feet=floor
      // A small tread impulse for the rig only. The eyes follow the pitch line.
      p.stairBias=.012*Math.sin(Math.abs(floor)*24*Math.PI/STAIR_HEIGHT*2)
    }else p.stairBias=0
    p.onStairs=!!s?.active
    if(grid){
      const ramp=townStep19(local,p,prev,feet)
      if(ramp!==null){
        floor=ramp;p.onStairs=true
        if(p.grounded&&p.vy<=0&&Math.abs(floor-prev)<.23)feet=floor
      }
    }
    const hi=game.contactArea
    const solids=grid?grid.query(p.pos.x-radius,p.pos.z-radius,p.pos.x+radius,p.pos.z+radius,true):hi.solids
    if(!p.onStairs)for(const b of solids){
      if(b.hazard16||b.disabled||b.rayOnly||b.max.y>Math.max(prev,feet)+.006||b.max.y<=floor)continue
      if(inside(b,p.pos,radius-.001))floor=b.max.y
    }
    if(p.vy<=0&&feet<=floor+.0003){
      if(!p.grounded&&p.vy< -1.1){
        const effort=clamp(-p.vy/5.3,0,1)
        p.landAge=0;p.land=effort;p.step=.18
        sound.play('land',0,.38+.54*effort)
      }
      feet=floor;p.vy=0;p.grounded=true;p.lastGround=0
    }else{
      if(p.grounded&&feet<floor)p.vy=0
      p.grounded=false;p.lastGround+=h
    }
    p.foot=feet
  }
  p.airborne=ease(p.airborne,p.grounded?0:1,19,dt)
  p.land*=Math.exp(-dt*7.3)
  const drop=p.land*Math.sin(Math.min(Math.PI,p.landAge*15))
  return p.foot-.099*drop
}
