import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {rng,texture} from './materials.js'
const V=T.Vector3,S=T.MathUtils.smoothstep,pi=Math.PI
export const duration=.92,release=.46
// View-model and in-flight prop share a silhouette and materials. All scene
// dimensions here are for visual presentation in the game.
function fieldProp(){
  const root=new T.Group()
  const wood=new T.MeshStandardMaterial({color:0xeecb9e,map:scans.weapon_walnut,normalMap:scans.wood_nor_gl,roughness:.72})
  const r=rng(7942)
  const patina=texture(1024,384,(ctx,w,h)=>{
    ctx.fillStyle='#4a4d38';ctx.fillRect(0,0,w,h)
    ctx.font='bold 32px serif';ctx.fillStyle='#bda673';ctx.fillText('民 廿 六',64,152)
    for(const y of [34,344]){ctx.fillStyle='#91814a';ctx.fillRect(0,y,w,5)}
    for(let i=0;i<33000;i++){
      const x=r()*w,y=r()*h
      ctx.fillStyle=i%3?'#1d1c1a':'#bfada0'
      ctx.globalAlpha=(.15+.6*r())*(y>55&&y<335?.41:.88)
      ctx.fillRect(x,y,.73+r()**6*9,1+r()**9*2)
    }
    for(let i=0;i<110;i++){
      const x=r()*w,y=r()*h
      ctx.strokeStyle=i%2?'#b48353':'#261c13';ctx.globalAlpha=.32
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r()*58,y+22*r()-11);ctx.stroke()
    }
  })
  const iron=new T.MeshStandardMaterial({map:patina,metalness:.43,roughness:.79,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough})
  const edge=new T.MeshStandardMaterial({color:0x706c5c,roughness:.49,metalness:.68})
  const tar=new T.MeshStandardMaterial({color:0x272923,roughness:.72})
  function spin(mat,...profile){
    const pts=profile.map(([y,r])=>new T.Vector2(r,y))
    const m=new T.Mesh(new T.LatheGeometry(pts,48),mat)
    root.add(m)
    return m
  }
  spin(wood,[-.11,0],[-.109,.021],[-.099,.022],[-.084,.021],[-.066,.0165],[.058,.016],[.083,.02],[.098,.02])
  spin(edge,[-.118,0],[-.118,.021],[-.116,.023],[-.103,.023],[-.102,.022])
  spin(edge,[.078,.019],[.084,.022],[.091,.025])
  spin(iron,[.087,.023],[.09,.041],[.094,.043],[.188,.043],[.192,.041],[.195,0])
  for(const h of [.093,.185]){
    spin(tar,[h-.004,.042],[h-.003,.044],[h,.044],[h+.004,.043])
    spin(edge,[h,.044],[h+.0008,.0443],[h+.0018,.044],[h+.002,.043])
  }
  spin(tar,[.194,.022],[.196,.022],[.197,.019],[.197,0])
  root.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
  return root
}
export function gestures(handSource,armSource){
  const root=new T.Group(),palm=handSource.clone(),arm=armSource.clone()
  const field=fieldProp(),prop=field.clone(),bandage=new T.Group()
  prop.scale.setScalar(1000);prop.position.set(1,-7,-1)
  root.name='第一人称 · 交互';root.scale.setScalar(.001);root.visible=false
  root.add(palm,arm);palm.add(prop,bandage)
  const fabric=texture(512,256,(g,w,h)=>{
    const r=rng(4381)
    g.fillStyle='#d7c8ab';g.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=3){
      g.fillStyle=y<7||y>247?'#a68866':'#f1ead5'
      g.fillRect(0,y,w,1)
      g.fillStyle='#5b4e3691'
      for(let x=0;x<w;x+=3)g.fillRect(x,y,1,1+r()*1.9)
    }
    for(let i=0;i<6100;i++){
      g.fillStyle=i%3?'#6948262a':'#efe6cd87'
      g.fillRect(r()*w,r()*h,1+r()**8*21,1+r())
    }
    for(let y of [7,12,242,247]){g.fillStyle='#86755f';g.fillRect(0,y,w,1)}
  })
  const cotton=new T.MeshStandardMaterial({color:0xd3d0c4,map:fabric,normalMap:scans.jute_nor_gl,roughness:.98,side:T.DoubleSide})
  const strip=new T.Mesh(new T.CylinderGeometry(20,20,71,44),cotton)
  strip.position.set(0,-13,-3);bandage.add(strip)
  for(let i=0;i<5;i++){
    const rim=new T.Mesh(new T.TorusGeometry(19.5-i*3,1,6,46),cotton)
    rim.position.set(0,22.5,-3);rim.rotation.x=pi/2;bandage.add(rim)
  }
  const loose=new T.Mesh(new T.PlaneGeometry(1,1,28,8),cotton)
  loose.frustumCulled=false;bandage.add(loose)
  const geo=loose.geometry,points=geo.attributes.position,uv=geo.attributes.uv
  bandage.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  const axis=new V(0,0,1),wrist=new V(),elbow=new V()
  const carry=new T.CatmullRomCurve3([
    new V(184,-381,-221),new V(152,-237,-351),new V(118,-121,-397),
    new V(138,-64,-391),new V(241,51,-310),new V(154,111,-378),
    new V(67,56,-511),new V(-32,-45,-519),new V(-73,-124,-472),
    new V(-15,-244,-354),new V(142,-332,-251),new V(237,-390,-218)
  ])
  function pose(toss,aid){
    root.visible=toss>0||aid>0
    if(!root.visible)return
    const t=duration-toss
    prop.visible=toss>0&&t<release-1e-6
    bandage.visible=!toss
    if(toss>0){
      const u=t<release?.545*t/release:.545+.455*(t-release)/(duration-release)
      carry.getPoint(u,palm.position)
      const swing=S(t,.305,.563),wind=S(t,0,.286)-swing
      palm.rotation.set(.56*wind-.87*swing-.27,.47-.73*swing,.46-.72*wind+.55*swing,'YXZ')
      const open=S(t,.399,.516)
      for(const part of palm.children)if(part.morphTargetInfluences){
        const weights=part.morphTargetInfluences
        weights.fill(0);weights[6]=1-open;weights[7]=open
      }
      prop.rotation.x=-.037
    }else{
      const a=aid*2*pi,reach=S(aid,0,.21)-S(aid,.85,1)
      palm.position.set(124-81*reach-65*Math.sin(a*2)*reach,-332+209*reach+24*Math.cos(a*2),-351-114*reach-39*Math.cos(a*2.0))
      palm.rotation.set(-.64+.36*Math.cos(a*2),.66+.27*Math.sin(a*2),.65+.43*Math.sin(a*2.0),'YXZ')
      for(const part of palm.children)if(part.morphTargetInfluences){
        const weights=part.morphTargetInfluences
        weights.fill(0);weights[6]=.88;weights[7]=.12
      }
      for(let i=0;i<points.count;i++){
        const s=uv.getX(i),h=uv.getY(i)-.5,curve=Math.sin(pi*s)
        const curl=Math.sin(7*s+a*2)*.26+.63*s
        points.setXYZ(i,-s*(221+35*Math.cos(a*2))+3,-13+70*h*Math.cos(curl)-s*s*86-24*curve,
          -22.6+70*h*Math.sin(curl)*s-43*s+curve*(5*Math.sin(12*s-a*2)+2*Math.sin(18*h+6*s)))
      }
      points.needsUpdate=true;geo.computeVertexNormals()
    }
    wrist.set(49,-28,55).applyQuaternion(palm.quaternion).add(palm.position)
    elbow.set(274+.31*palm.position.x,-181+.64*palm.position.y,43).sub(wrist)
    arm.position.copy(wrist)
    arm.scale.z=Math.max(.93,elbow.length()/359)
    arm.quaternion.setFromUnitVectors(axis,elbow.normalize())
    arm.position.addScaledVector(elbow,-7)
  }
  return {root,field,pose}
}
