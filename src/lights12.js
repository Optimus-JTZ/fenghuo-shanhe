import * as T from '../vendor/three.module.js'

// Keep a fixed light count when changing storey. Scene lights remain addressable
// by their animation code and by the transport solver. Only their local proxies
// participate in the forward pass. No per-floor shader variants.
export function fieldLights(scene,options){
  const channels=[],look=new T.Vector3(),offset=new T.Vector3()
  const stair=new T.PointLight(0xffba74,0,8.1,1.78)
  const lobby=new T.PointLight(0xffc694,0,9.6,1.82)
  scene.add(stair,lobby)
  scene.traverse(l=>{
    if(!l.isPointLight)return
    l.layers.set(6)
    channels.push({l,pos:new T.Vector3(),score:0,used:false,current:0})
  })
  const pool=Array.from({length:7},()=>{
    const slot=new T.PointLight(0xffffff,0,1,2)
    scene.add(slot)
    return slot
  })
  const active=[]
  let phase=0
  return function relight(camera,dt,night,floorNo){
    const eye=camera.position,side=eye.x>0?1:-1
    camera.getWorldDirection(look)
    stair.position.set(31.09*side,3.74+((eye.z>=27&&floorNo!==1)||floorNo===7?-4.15:0),27)
    lobby.position.set(23*side,2.78,27)
    const at=Math.abs(eye.x)>15&&Math.abs(eye.z-27)<13&&floorNo>0
    stair.intensity=at?9.2*(night?1.17:1):0
    lobby.intensity=at&&(floorNo===2||floorNo===7)?11.82:0
    active.length=0
    outer:for(const c of channels){
      const l=c.l
      if(l.intensity<.018)continue
      for(let o=l;o;o=o.parent)if(!o.visible)continue outer
      if(l.parent===scene)c.pos.copy(l.position)
      else l.getWorldPosition(c.pos)
      offset.subVectors(c.pos,eye)
      const d=offset.length(),z=look.dot(offset)
      if(z< -l.distance&&d>l.distance)continue
      const focal=.52+Math.max(0,z)/(d+.01)
      c.score=l.intensity*focal*(c.used?1.14:1)/(2.6+d*d)
      active.push(c)
    }
    const shop=!scene.userData.frontier17&&floorNo&&scene.userData.arcades20
    const site=scene.userData.district19||shop
    if(site){
      phase+=dt
      for(const lamp of site.lamps){
        if(lamp.part.broken)continue
        let proxy=lamp.proxy
        if(!proxy){
          const pos=new T.Vector3(lamp.x,lamp.y-.091,lamp.z)
          const tag=1+4*lamp.p.index+lamp.level
          proxy=lamp.proxy={pos,score:0,l:{position:pos,color:new T.Color(0xffb669),distance:5.5+tag/2048,decay:1.84,intensity:0}}
        }
        if(shop)proxy.pos.y=lamp.y-.091+shop.root.parent.position.y
        offset.subVectors(proxy.pos,eye)
        const d2=offset.lengthSq()
        if(d2>23*23)continue
        const z=look.dot(offset)
        if(z< -5.5)continue
        const gain=1+.044*Math.sin(phase*10.44+lamp.x)+.027*Math.sin(phase*16.72+lamp.z)
        const l=proxy.l
        l.intensity=lamp.power*(night?12.34:10.6)*gain
        proxy.score=l.intensity*(.92+Math.max(0,z)/Math.sqrt(d2+.05))/(1.9+d2)
        active.push(proxy)
      }
    }
    active.sort((a,b)=>b.score-a.score)
    for(const c of channels)c.used=false
    for(let i=0;i<pool.length;i++){
      const l=pool[i],q=i>=5&&!site&&options.quality==='steady'?null:active[i]
      if(!q){l.intensity=0;continue}
      const s=q.l
      q.used=true;l.position.copy(q.pos);l.color.copy(s.color)
      l.decay=s.decay;l.distance=s.distance;l.intensity=s.intensity
    }
  }
}
