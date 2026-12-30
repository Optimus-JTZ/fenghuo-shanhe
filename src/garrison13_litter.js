import * as T from '../vendor/three.module.js'
import {scans} from './props.js'

// The path is supplied by the objective controller. The carrying hands,
// wrapped casualty and bed share its rigid frame, including during turns.
export function litter13(parent){
  const frame=new T.Group()
  parent.add(frame);frame.visible=false
  frame.name='撤离 · 裹毯伤员'
  const wood=new T.MeshStandardMaterial({map:scans.wood_Diffuse,color:0xbc955e,roughness:.75})
  const iron=new T.MeshStandardMaterial({color:0x393734,metalness:.57,roughness:.61})
  const skin=new T.MeshStandardMaterial({color:0xac8061,roughness:.82})
  const linen=new T.MeshStandardMaterial({color:0xe0d0ad,roughness:.91,map:scans.twill_Diffuse})
  const wool=new T.MeshStandardMaterial({color:0xcac3a3,emissive:0x17140e,roughness:.94,map:scans.twill_Diffuse,side:T.DoubleSide})
  const plank=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,12),orb=new T.SphereGeometry(1,16,9)
  function add(g,m,x,y,z,w,h,d,ax=0,ay=0,az=0){
    const a=new T.Mesh(g,m)
    a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(ax,ay,az)
    a.castShadow=a.receiveShadow=true;frame.add(a)
  }
  for(const side of [-1,1]){
    add(rod,wood,.312*side,0,0,.025,2.738,.025,Math.PI/2)
    add(plank,wood,0,-.043,.856*side,.681,.061,.061)
    for(const k of [-1,1]){
      add(rod,iron,.312*side,.002,k*.892,.036,.117,.036,Math.PI/2)
      add(rod,linen,.312*side,0,k*1.251,.028,.196,.028,Math.PI/2)
    }
  }
  add(plank,linen,0,-.042,0,.619,.041,1.958)
  add(orb,linen,0,.025,-.746,.251,.066,.209)
  add(orb,skin,0,.151,-.787,.091,.112,.125)
  add(orb,linen,0,.154,-.847,.108,.12,.084)
  for(const side of [-1,1]){
    add(orb,skin,side*.046,.238,-.788,.029,.013,.051)
    add(orb,iron,side*.038,.252,-.825,.023,.003,.006)
  }
  add(orb,skin,0,.252,-.789,.019,.027,.028)
  add(orb,iron,0,.137,.838,.172,.129,.097)
  const sheet=new T.PlaneGeometry(1,1,19,39),p=sheet.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)*2,t=p.getY(i)+.5,z=t*1.52-.687
    const size=.198+.048*Math.cos(t*3.19)
    const mound=.216+.09*Math.exp(-((z+.414)**2)*18)+.075*Math.exp(-((z-.479)**2)*72)
    const ripple=.018*Math.sin(u*8.74+t*28)+.009*Math.cos(u*17-t*39)+.008*Math.sin(t*67)
    p.setXYZ(i,u*size*1.17,(1-u**4)*(mound+ripple)+.012,z+.018*Math.cos(4*u+t))
    sheet.attributes.uv.setXY(i,u*1.9,t*4.25)
  }
  sheet.computeVertexNormals()
  add(sheet,wool,0,0,0,1,1,1)
  const place=(s,clock)=>{
    const a=s.convoy
    frame.visible=!!a&&!a.done&&s.floor===2&&s.stage==='stand'
    if(!frame.visible)return
    frame.position.set(a.x,.837+(a.moving?.019:0)*Math.sin(clock*8.6),a.z)
    frame.rotation.set(a.moving?.016*Math.sin(6.4*clock):0,a.angle||0,.014*Math.sin(4.4*clock),'YXZ')
    frame.updateMatrixWorld(true)
  }
  return {place,grip:(v,side,lead)=>v.set(side*.312,.006,lead?1.196:-1.196).applyMatrix4(frame.matrixWorld)}
}
