import * as T from '../vendor/three.module.js'
import {gradient} from './materials.js'
import {scans} from './props.js'
import {papers09} from './storyprops09_letters.js'
import {parcels09} from './storyprops09_parcels.js'
import {signal09} from './storyprops09_signal.js'
import {fire09} from './storyprops09_fire.js'

// Target centres in the second-floor coordinate system. Interaction distance
// is checked horizontally by the campaign so tilted surfaces stay reachable.
export const storyPoints09={
  arrive:[10.08,.98,17.1], seal:[0,1.18,.16], warn:[0,1.45,53.4],
  relay:[10.806,1.23,17.147], medicine:[18.98,.73,10.07], rescue:[-14.2,1.05,16.5],
  parcel:[18.98,.73,10.07], stairs:[-19.04,1.35,10.07], fire:[3.96,.53,5.84],
  orders:[10.806,1.23,17.147], collect:[10.04,.95,17.18]
}

export function storyprops09(group){
  const mat=(color,roughness,metalness=0,params={})=>new T.MeshStandardMaterial({color,roughness,metalness,...params})
  function sub(parent,x,y,z,name){
    const node=new T.Group()
    node.name=name;node.position.set(x,y,z);parent.add(node)
    return node
  }
  const kit={
    sub,wood:mat(0xf5e5c1,.89,0,{map:scans.wood_Diffuse,normalMap:scans.wood_nor_gl}),
    material:mat(0xffffff,.84),
    iron:mat(0xcbbaa1,.64,.43,{map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl}),
    cloth:mat(0xf0e7d2,.93,0,{normalMap:scans.twill_nor_gl,roughnessMap:scans.twill_Rough}),
    jute:mat(0xd9caac,.92,0,{map:scans.jute_Diffuse,normalMap:scans.jute_nor_gl,roughnessMap:scans.jute_Rough}),
    shade:new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false,color:0x0a0504,
      map:gradient([[0,'#fff'],[.38,'#ffffffdc'],[1,'#ffffff00']])})
  }
  const lamp=new T.PointLight(0xffb466,0,5.9,1.77);group.add(lamp)
  const papers=papers09(group,kit),parcels=parcels09(group,kit),signal=signal09(group,kit),fire=fire09(group,kit)
  function update(stage,t=0,progress=0){
    const p=T.MathUtils.clamp(progress,0,1)
    lamp.intensity=0
    if(['breach','aid','rally','last','rescue','press','blockade','siege','daybreak','fire','rearguard','stand','collect','finishPost'].includes(stage)){
      lamp.position.set(-13.03,.29,13.53)
      lamp.color.setHex(0xffb978);lamp.intensity=1.63+.081*Math.sin(t*19)+.057*Math.cos(t*13)
      lamp.distance=3.18
    }
    if(stage==='medicine'||stage==='parcel'||stage==='stairs'){
      lamp.position.set(stage==='stairs'?-18.31:18.39,2.07,10.28)
      lamp.color.setHex(0xffc286);lamp.intensity=4.36+.135*Math.sin(t*24)
      lamp.distance=3.9
    }
    papers(stage,t,p);parcels(stage,t,p);signal(stage,t,p);fire(stage,t,p,lamp)
  }
  update('supply')
  return {update}
}
