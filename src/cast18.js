import {Vector3} from '../vendor/three.module.js'
// Keep the stable three-slot tactics/voice interface. Each front owns
// three distinct portrait registrations, separate from porters and rowers.
export const cast18={
  jiangqiao:[100,102,103],bridge:[104,105,107],luodian:[108,109,110],
  taierzhuang:[113,114,115],wuhan:[117,118,119],rail:[120,121,122],
  huai:[123,124,125],dujiang:[126,127,128],
  changsha:[136,137,138],liaoshen:[139,140,141],pingjin:[142,143,144],hengyang:[145,146,147]
}
export function companies18(list,create,g,s,p,face){
  const original=list.slice(),pool=new Map(),target=new Vector3(),test=new Vector3()
  const dist=(x,z,u,v)=>Math.hypot(x-u,z-v)
  function prepare27(key){
    const seeds=cast18[key]
    let crew=original
    if(seeds){
      if(!pool.has(key))pool.set(key,seeds.map((seed,i)=>{
        const unit=create('ally',seed)
        unit.id=i
        return unit
      }))
      crew=pool.get(key)
    }
    return crew
  }
  function assign(key){
    const crew=prepare27(key)
    for(let i=0;i<3;i++){
      if(list[i]===crew[i])continue
      list[i].root.visible=list[i].live=false
      list[i]=crew[i]
    }
  }
  function stations(key,idx,stepNo){
    if(!cast18[key])return
    const no=cast18[key][0]+idx*11
    const role=no%3
    const slots=[[-3,7],[3,7],[-7,5]]
    const arranged=[]
    for(let i=0;i<3;i++){
      const [x,z]=slots[i],phase=no*1.713+i*2.17
      list[i].job18=(i+role)%3
      let placed=false
      // Choose only clear, flat ground reachable from a validated waypoint.
      for(let n=0;n<8;n++){
        const t=phase+n*2.42,d=1.04-n*.12
        const X=x+d*Math.cos(t),Z=z+d*Math.sin(t)
        if(dist(X,Z,p.pos.x,p.pos.z)<1.36||dist(X,Z,stepNo.x,stepNo.z)<1.17)continue
        if(g.contactArea.solids.some(b=>!b.disabled&&!b.rayOnly&&b.max.y>.005&&b.min.y<1.85&&
          X>b.min.x-.54&&X<b.max.x+.54&&Z>b.min.z-.54&&Z<b.max.z+.54))continue
        test.set(x,0,z)
        for(let j=0;j<6;j++)g.collide(test,(X-x)/6,(Z-z)/6,0,1.8)
        if(dist(test.x,test.z,X,Z)>.002)continue
        arranged.push([X,Z,list[i].job18===0?Math.atan2(p.pos.x-X,p.pos.z-Z):Math.PI+.4*Math.sin(phase)])
        placed=true;break
      }
      if(!placed)arranged.push([x,z,Math.PI])
    }
    return arranged
  }
  function wait(a,dt){
    const role=a.job18,phase=(a.profile?.tilt||0)*43+a.id*1.971
    const u=s.time*(.48+.07*a.id)+phase,side=a.pos.x>0?1:-1
    const near=dist(p.pos.x,p.pos.z,a.pos.x,a.pos.z)
    a.speed=0;a.move*=Math.exp(-dt*9)
    const respond=a.signal15>.05||a.cover15>.05
    const bearing=role===0&&near<5.9&&!respond?p.pos:respond&&p.guide17?p.guide17:
      target.set(a.pos.x+side*(role===2?5.1:2.2)+3.65*Math.sin(u),role===2?2.1:1.16,a.pos.z-10.8)
    face(a,bearing,dt*.4)
    const low=respond?.33:role===1?.86+.065*Math.sin(u*.73):role===2?.13:.04
    const aim=respond?.79:role===2?.41+.19*Math.sin(u):role===1?.19:.03
    a.crouch+=(low-a.crouch)*(1-Math.exp(-dt*4.6))
    a.aim+=(aim-a.aim)*(1-Math.exp(-dt*4.7))
  }
  return {assign,stations,wait,prepare27}
}
