import * as T from '../vendor/three.module.js'
import {gangway30} from './landing30.js'
import {lots28} from './additions28.js'
import {roads27} from './ground27.js'
import {train21} from './branches21.js'
import {builders19,area19} from './maps19.js'
import {plotBoundary19,extraPlots19} from './plots19.js'
import {openLots19} from './structure19.js'
import {portals19} from './portals19.js'
import {dispatch19} from './paper19.js'
import {hunt19} from './hunt19.js'
import {integrity19} from './integrity19.js'
import {decorate19} from './set19.js'
import {grid19,townBounds19} from './spatial19.js'

const V=T.Vector3
function fitTerrain(site){
  // Existing landscape rises beyond the old walking boundary. Cut only
  // the footprints beneath floors. Keep embankments and mud outside.
  const {root,plots}=site
  root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||!o.geometry?.isPlaneGeometry&&o.geometry?.type!=='PlaneGeometry')return
    const g=o.geometry,t=g.attributes.position
    if(!t||t.count<7000)return
    let changed=false
    for(let i=0;i<t.count;i++){
      const y=t.getY(i)
      if(y<.004||y>3.4)continue
      const x=t.getX(i),z=t.getZ(i)
      for(const p of plots)if(Math.abs(x-p.x)<=p.hx+.52&&Math.abs(z-p.z)<=p.hz+.52){
        t.setY(i,-.007)
        changed=true;break
      }
    }
    if(changed){t.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()}
  })
}
export function construct19(place){
  const build=builders19.get(place)
  if(!build)throw Error('Unknown front '+place)
  const root=new T.Group(),area=area19(place)
  const block=(x,z,w,d,high,bottom=0)=>{
    const b=new T.Box3(new V(x-w*.5,bottom,z-d*.5),new V(x+w*.5,high,z+d*.5))
    area.boxes.push(b)
    if(bottom<1.6&&high>.1)area.solids.push(b)
    return b
  }
  const site={place,root,area,plots:[],block}
  const ferry=place==='river17'
  if(!ferry)root.userData.site19=site
  const update=build(root,place,plotBoundary19(root,block))
  delete root.userData.site19
  block(0,-22.5,160,145,0,-.34)
  if(ferry)return {root,update,area,site:null}
  const t0=performance.now()
  extraPlots19(site)
  lots28(site)
  train21(site)
  fitTerrain(site)
  area.rooms=site.plots;area.site19=site
  townBounds19(area,site.plots)
  site.append28=site.plots.splice(site.initial28)
  site.yard27=true
  openLots19(site,decorate19)
  area.grid19=grid19(area)
  site.damage=integrity19(site)
  const road=roads27(site)
  area.grid19.rebuild()
  site.hunt=hunt19(site)
  site.ms=performance.now()-t0
  area.climb19=(pos,prior,feet,grounded)=>{
    let ground=site.tram27?site.tram27.surface(pos,prior,feet,grounded):site.van28?site.van28.surface(pos,prior,feet,grounded):-Infinity
    if(site.pier33)ground=Math.max(ground,site.pier33.surface(pos.x,pos.z))
    if(site.hai33)ground=Math.max(ground,site.hai33.surface(pos.x,pos.z))
    if(place==='north17')ground=gangway30(pos.x,pos.z)
    for(const van of site.vans29||[])ground=Math.max(ground,van.surface(pos,prior,feet,grounded))
    for(const r of site.stairs){
      if(r.flight.broken||prior<r.low-.2||prior>r.high+.94)continue
      const {p,lane,width,run,low,high}=r
      const u=p.u(pos.x,pos.z),v=p.v(pos.x,pos.z)
      if(Math.abs(v)>run*.5+.065||Math.abs(u-lane)>width*.5+.081)continue
      const f=T.MathUtils.clamp(.5-v/run,0,1)
      const y=low+f*(high-low)
      if(y>prior+(grounded?.23:.131)||y<feet-.27&&prior<low+.05)continue
      if(y>ground)ground=y
    }
    return ground
  }
  site.locate=(x,z,y=1.6)=>{
    for(const p of site.plots){
      if(y>=p.h+.11||Math.abs(x-p.x)>p.hx-.07||Math.abs(z-p.z)>p.hz-.07)continue
      return p
    }
    return null
  }
  site.shield23?.sync()
  site.paper=dispatch19(site)
  site.portals19=portals19(site)
  return {root,area,site,update(t,cam,event){
    site.shield23?.sync()
    site.breeze27.value=t
    road(t,event)
    update(t,cam,event)
    site.paper.locate()
    if(site.paper.taken19)site.paper.model.visible=false
    site.fabric.flush()
  }}
}
