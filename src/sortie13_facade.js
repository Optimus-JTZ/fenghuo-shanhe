import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'

const H=4.15,P=Math.PI
const centres=[-24,-16,-8,0,8,16,24]
// This is the back of the actual fighting bay. A missing brick or burst
// sandbag in that bay must still be absent when we get down to street level.
// Clip the pieces themselves, including projecting caps and iron mullions.
export function fightingBay(scene,K,zone){
  const {group,m}=K
  const pieces=[],buckets=new Map(),hitVolumes=[],scratch=new T.Vector3()
  const cube=new T.BoxGeometry(),matrix=new T.Matrix4(),color=new T.Color()
  const rim=new T.InstancedMesh(m.chip,m.rubble,388)
  rim.count=0;rim.name='外緣 · 暴露磚芯';rim.receiveShadow=true;group.add(rim)
  function add(mat,x,y,w,h,d,col,z=0,soft=false){
    if(!buckets.has(mat)){
      const mesh=new T.InstancedMesh(soft?m.cushion:cube,mat,soft?216:480)
      mesh.castShadow=mesh.receiveShadow=true
      mesh.name='北面第二層 · 迎街斷面'
      mesh.count=0;group.add(mesh);buckets.set(mat,mesh)
    }
    pieces.push({mesh:buckets.get(mat),x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z,d,col,soft})
  }
  for(let x=-20;x<=20;x+=8){
    add(m.plaster,x,2.075,2.35,H,.552,0xcfbfa8)
    add(m.wall,x,2.075,1.04,H,.143,0x928879,-.33)
    for(const s of [-1,1])add(m.wall,x+s*.768,2.075,.082,H,.091,0xb29f8e,-.28)
  }
  for(let x=-16;x<=16;x+=8){
    add(m.brick,x,.31,5.65,.62,.53,0x927664)
    add(m.wall,x,.63,5.794,.13,.779,0xc6bba9)
    add(m.wall,x,3.569,5.65,1.16,.53,0xc1b49d)
    add(m.wall,x,3.008,5.734,.25,.68,0xbeb098)
    for(const sign of [-1,1]){
      add(m.brick,x+2.65*sign,1.74,.332,2.36,.484,0xb69481)
      add(m.iron,x+2.478*sign,1.76,.047,2.15,.097,0x382e23,-.217)
      for(let j=0;j<6;j++)add(m.twill,x+sign*(2.347+.066*Math.sin(x+j)),1.224+.222*j,.881,.252,.5,j%2?0x675b47:0x453d32,.091,true)
    }
    for(let k=0;k<2;k++)for(let j=-2;j<=2;j++){
      add(m.twill,x+.03-.186*k+j*1.045,.792+k*.205,1.095,.255,.578,(j+k)%2?0x60513c:0x4d4235,.098,true)
    }
  }
  const gate=zone.block(0,0,42.4,.86,8.34,H-.03)
  gate.surfaceTrace=(ray,point)=>{
    let best=Infinity
    for(const b of hitVolumes){
      if(!ray.intersectBox(b,scratch))continue
      const d=ray.origin.distanceToSquared(scratch)
      if(d<best){best=d;point.copy(scratch)}
    }
    return best<Infinity
  }
  const update=rectangles=>{
    for(const mesh of buckets.values())mesh.count=0
    let used=0
    for(const part of pieces){
      const {x0,x1,y0,y1,z,d,mesh,col}=part
      let tiles=[[x0,y0,x1,y1]]
      for(const [a,b,c,e] of rectangles||[]){
        if(c<=x0||a>=x1||e<=y0||b>=y1)continue
        const next=[]
        for(const t of tiles){
          const [l,v,r,u]=t
          if(c<=l||a>=r||e<=v||b>=u){next.push(t);continue}
          if(a-l>.021)next.push([l,v,a,u])
          if(r-c>.021)next.push([c,v,r,u])
          if(b-v>.021)next.push([Math.max(l,a),v,Math.min(c,r),b])
          if(u-e>.021)next.push([Math.max(l,a),e,Math.min(c,r),u])
        }
        tiles=next
      }
      for(const [l,v,r,u] of tiles){
        if(mesh.count>=mesh.instanceMatrix.count||r-l<.012||u-v<.012)continue
        matrix.makeScale(r-l,u-v,d).setPosition((l+r)/2,H+(v+u)/2,z)
        mesh.setMatrixAt(mesh.count,matrix);mesh.setColorAt(mesh.count++,color.set(col))
        const box=hitVolumes[used]??(hitVolumes[used]=new T.Box3())
        box.min.set(l,H+v,z-d/2);box.max.set(r,H+u,z+d/2);used++
      }
    }
    hitVolumes.length=used
    // Only expose chips backed by surviving masonry. Large bursts can
    // remove an entire row, leaving no floating rim at a shared boundary.
    rim.count=0
    const rand=rng(37351)
    function fragment(x,y){
      if(rim.count>=rim.instanceMatrix.count)return
      let z=Infinity
      for(const b of hitVolumes)if(b.min.x<=x&&b.max.x>=x&&b.min.y<=y+H&&b.max.y>=y+H)z=Math.min(z,b.min.z)
      if(!Number.isFinite(z)||z>-.18)return
      const w=.057+.124*rand()
      matrix.makeRotationY(rand()*3).scale(scratch.set(w,w*.723,.061+rand()*.043)).setPosition(x,H+y,z+.024)
      rim.setMatrixAt(rim.count,matrix)
      rim.setColorAt(rim.count++,color.set(rand()<.42?0x78604d:0x4b3931))
    }
    for(const [a,b,c,d] of rectangles||[]){
      if(rim.count>=rim.instanceMatrix.count)break
      for(let v=b+.026;v<d;v+=.118){fragment(a-.031,v);fragment(c+.036,v)}
      for(let u=a+.064;u<c;u+=.155){fragment(u,b-.038);fragment(u,d+.031)}
    }
    rim.instanceMatrix.needsUpdate=true
    if(rim.instanceColor)rim.instanceColor.needsUpdate=true
    rim.boundingSphere=null
    for(const mesh of buckets.values()){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      mesh.boundingSphere=null
    }
  }
  scene.userData.syncFacade13=update
  update(scene.userData.interiorDamage?.facade?.()||[])
}

export function facade13(k){
  const {box,m,block,tube,put,flat,beam}=k
  const roll=rng(19371031),r=(a,b)=>a+roll()*(b-a)
  const dim=new T.MeshLambertMaterial({color:0x171717})
  const light=new T.MeshBasicMaterial({color:0xe1bf86})
  const pane=new T.MeshStandardMaterial({color:0x3a4848,metalness:.17,roughness:.41})
  const cable=(a,b,sag,width)=>{
    let prev=a
    for(let i=1;i<=14;i++){
      const t=i/14,now=a.map((q,j)=>q+(b[j]-q)*t)
      now[1]-=4*t*(1-t)*sag
      beam(m.iron,prev,now,width,0x271d12);prev=now
    }
  }
  // Deep lintels, signal wire and hanging shades inside the recesses.
  for(const x of centres){
    for(let n=1;n<=5;n++){
      const y=n*H
      const wood=0x53452f
      box(m.wood,x,y+3.07,2.143,6.932,.253,.30,0,0,0,wood)
      box(m.wall,x-1.867,y+2.001,2.773,.32,3.817,.314,0,0,0,0x4f4a41)
      if((x/8+n)%3!==1){
        const u=x+r(-1.23,1.28),v=y+r(2.037,2.54)
        tube(m.iron,u,(v+y+3.75)/2,1.764,.014,y+3.75-v,.014)
        put(m.sphere,m.iron,u,v,1.764,.318,.102,.318,0,0,0,0x322c22)
        if(roll()<.46)put(m.sphere,light,u,v-.093,1.764,.055,.089,.055)
      }
      if(n===1||n===2){
        box(m.wood,x+1.387,y+1.166,2.792,1.137,1.938,.81,0,0,0,wood)
        box(m.wood,x+1.387,y+2.146,2.792,1.218,.13,.876)
      }
      if(n===1)continue
      if(roll()>.58){
        const step=x+(roll()>.5?.87:-.87)
        for(let j=0;j<4;j++)box(m.wood,step+j*.266,y+1.931,.152,.247,1.967,.091,0,0,.077*j,0x65523a)
        box(m.wood,step+.416,y+1.724,.09,1.328,.151,.086,0,0,.41,0x7e674a)
      }
    }
  }
  for(const level of [2,4]){
    const y=level*H-.167
    for(let x=-28;x<28;x+=8){
      box(m.iron,x,y,-.534,.113,.128,.443,0,0,0,0x483929)
      cable([x,y,-.675],[x+8,y,-.675],r(.07,.32),.016)
    }
  }
  // Five upper storeys, with deep reveals instead of black windows glued
  // to a plane. The row immediately over the exits is supplied separately.
  for(let n=1;n<=5;n++){
    const y=H*n
    box(m.wall,0,y+.031,.75,64,.206,2.6,0,0,0,0x867e71)
    box(m.wall,0,y-.085,-.347,64,.122,.152,0,0,0,0xbcb09c)
    box(dim,0,y+1.95,3.79,64,4.19,.17)
    box(m.wall,0,y+3.978,1.78,64,.27,4.06,0,0,0,0x847c69)
    for(let x=-28;x<=28;x+=8){
      if(n===1&&Math.abs(x)<=20)continue
      box(m.plaster,x,y+2.074,0,2.35,H,.55,0,0,0,0xcabbaa)
      box(m.wall,x,y+2.067,-.34,1.04,H,.14,0,0,0,0x9c907c)
      for(const s of [-1,1])box(m.wall,x+s*.768,y+2.067,-.285,.081,H,.091,0,0,0,0xb29f8e)
    }
    for(const x of centres){
      if(n===1&&Math.abs(x)<=16)continue
      box(m.brick,x,y+.532,.022,5.65,1.054,.563,0,0,0,0x9e8d7d)
      box(m.wall,x,y+1.098,-.04,5.77,.129,.673,0,0,0,0xbfb5a4)
      box(m.plaster,x,y+3.702,.025,5.679,.898,.567,0,0,0,0xbcab93)
      box(m.wall,x,y+3.236,-.066,5.74,.099,.662,0,0,0,0x9a9082)
      for(const s of [-1,1]){
        box(m.wall,x+s*2.567,y+2.165,0,.531,2.076,.518)
        box(m.wall,x+s*2.541,y+2.225,1.95,.508,3.763,3.995,0,0,0,0x706b62)
      }
      for(let i=-3;i<=3;i++){
        const xx=x+i*.769
        if(!i||roll()>.09)box(m.iron,xx,y+2.166,.051,.051,2.149,.065,0,0,r(-.032,.032),0x252721)
        if(i<3&&roll()>.37)box(pane,xx+.384,y+2.904,.09,.728,.486,.021,0,0,0,roll()>.5?0x777677:0xb4b8b1)
      }
      box(m.iron,x,y+2.624,.041,4.66,.049,.091,0,0,0,0x373830)
      if(roll()<.42)box(m.wood,x,y+1.867,.117,4.88,.235,.091,0,0,r(-.18,.214),0x93734e)
      if(n===1||n<4&&roll()<.73){
        for(let row=0;row<2;row++)for(let j=0;j<5;j++){
          if(row&&roll()<.32)continue
          put(m.cushion,m.twill,x+(j-2)*.92+row*.071,y+1.278+.217*row,.139,.937,.266,.512,0,r(-.1,.1),r(-.047,.047),j%2?0x655840:0x594d3f)
        }
      }
      for(let u=0;u<6;u++){
        const X=x+r(-2.63,2.63),Y=y+r(.2,.8),w=r(.043,.194)
        flat(m.ash,X,Y,-.266,w*2,w*2,0,P)
        put(m.chip,m.rubble,X,Y,-.266,w*.37,w*.42,.021,0,0,r(0,6.28),0x413e35)
      }
    }
    for(const s of [-1,1]){
      box(m.brick,s*30.58,y+2.072,0,2.88,H,.584)
      box(m.wall,s*31.88,y+2.072,1.655,.364,H,4.04)
      if(n===1)block(s*26.582,0,10.828,.61,2*H,H)
    }
  }
  block(0,0,64,.592,H*6+.817,2*H)
  for(const s of [-1,1]){
    for(const a of [21.31,28.89]){
      const x=a*s
      tube(m.rust,x,12.41,-.521,.097,24.783,.097)
      for(let j=0;j<13;j++){
        tube(m.iron,x,.316+2.031*j,-.521,.121,.116,.121,0,0,0,0x675c48)
        box(m.iron,x,.316+2.031*j,-.388,.43,.061,.22,0,0,0,0x483c32)
      }
      beam(m.iron,[x,.316,-.521],[x,.176,-.821],.107,0x514b44)
    }
    for(const z of [-.194,-.447])box(m.wall,s*16,24.842,z,32,.31,.304,0,0,0,0xa0947a)
  }
  for(let j=0;j<16;j++){
    const x=(j-7.5)*4,h=j%5===3?.453:.79
    box(m.brick,x,24.91+h*.5,-.062,4,h,.323,0,0,0,0x786a5f)
    box(m.wall,x,24.954+h,-.068,4.046,.14,.49,0,0,0,0x988e7d)
  }
}
