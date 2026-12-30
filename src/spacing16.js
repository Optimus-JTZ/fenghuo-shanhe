import {Vector3} from '../vendor/three.module.js'

// A vault can land on a player who is looking down through the opening.
// Resolve the two body footprints in floor space, without moving the camera.
// Seek a tangent along solid cover if the outward step would meet a wall.
export function spacing16(game,player){
  const probe=new Vector3(),eye=new Vector3(),target=new Vector3()
  const turns=[0,.46,-.46,.92,-.92,1.38,-1.38,1.86,-1.86,2.53,-2.53,Math.PI]
  return function separate(a,dt){
    if(!a.live||a.retreat||dt<=0||a.ladder13>=0||a.climb13>=0||Math.abs(a.pos.y-(player.foot||0))>1.39)return
    const pos=a.pos,p=player.pos,x=pos.x-p.x,z=pos.z-p.z
    const limit=.343+.329*(a.profile?.width||1)
    if(x*x+z*z>=limit*limit){a.slip16=null;return}
    const gap=Math.hypot(x,z),step=Math.min(limit-gap,dt*5.8)
    const bearing=gap<.024?0:Math.atan2(x,z)
    let best=gap,bx=pos.x,bz=pos.z
    eye.copy(pos);eye.y+=1.03
    for(const offset of turns){
      const angle=bearing+offset*(a.id%2?1:-1)
      probe.copy(pos)
      game.collide(probe,step*Math.sin(angle),step*Math.cos(angle),pos.y,1.64)
      const g=Math.hypot(probe.x-p.x,probe.z-p.z)
      if(g<=best+1e-6||probe.distanceToSquared(pos)>(step+.008)**2)continue
      target.copy(probe);target.y+=1.03
      if(!game.sight(eye,target))continue
      best=g;bx=probe.x;bz=probe.z
      if(best>=limit-.0001||best>=gap+step*.999)break
    }
    // A corner can have a local maximum in the radial direction. Follow
    // a walkable tangent to a point on the clearance circle, even if the
    // first few centimetres of that path are slightly closer to the player.
    if(best-gap<.00001&&gap<limit-.001&&!a.slip16){
      let cost=Infinity
      for(let j=0;j<24;j++){
        const theta=j*Math.PI/12,tx=p.x+Math.sin(theta)*(limit+.025),tz=p.z+Math.cos(theta)*(limit+.025)
        const length=Math.hypot(tx-pos.x,tz-pos.z)
        if(length>=cost)continue
        const n=Math.ceil(length/.064)
        const dx=(tx-pos.x)/n,dz=(tz-pos.z)/n
        probe.copy(pos)
        let ok=true
        for(let i=0;i<n;i++){
          game.collide(probe,dx,dz,pos.y,1.64)
          if(Math.hypot(probe.x-p.x,probe.z-p.z)<Math.min(.55,gap-.015)){ok=false;break}
        }
        if(ok&&Math.hypot(probe.x-tx,probe.z-tz)<.011){
          a.slip16={x:tx,z:tz,px:p.x,pz:p.z}
          cost=length
        }
      }
    }
    if(a.slip16){
      const c=a.slip16
      const dx=c.x-pos.x,dz=c.z-pos.z
      const u=Math.min(1,4.25*dt/(Math.hypot(dx,dz)||1))
      probe.copy(pos);game.collide(probe,dx*u,dz*u,pos.y,1.64)
      if(Math.hypot(c.px-p.x,c.pz-p.z)>.12||probe.distanceTo(pos)>.008+dt*4.25||probe.distanceTo(pos)<.0001)a.slip16=null
      else{bx=probe.x;bz=probe.z;a.move=Math.max(a.move,.38)}
    }
    pos.x=bx;pos.z=bz
    if(best>gap+.001)a.move=Math.max(a.move,.38)
  }
}
