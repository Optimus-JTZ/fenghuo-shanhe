import * as T from '../vendor/three.module.js'
import {apron28} from './apron28.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
const {PI,min,max,sin,cos,abs}=Math,H=PI/2
const move=new T.Object3D()

// Place by the usable footprint rather than the author's origin. The
// middle of every room stays clear from one door through to the other.
const rooms={
  ticket:[
    [-1,'ticketdesk31',0,1,'ticket',.907],
    [ 1,'copyboard31',-.179,.971,'board',1.237],
    [ 1,'ration29',.985,.912],[-1,'oilbox29',1.163,.82]
  ],
  wire:[
    [-1,'wireoffice29',0,.934,'wire',1.07],
    [ 1,'splice31',.047,.948,'spool',.903],
    [ 1,'oilbox29',-1.169,.91]
  ],
  home:[
    [ 1,'kang31',-1.446,1,'home',.773],
    [-1,'teahearth27',-2.607,.945],[-1,'flatbread29',-.887,.941,'meal',.917],
    [-1,'books27',.861,.938],[1,'sewing28',1.123,.91],
    [1,'ration29',2.727,.932],[-1,'quiltload29',2.466,.884]
  ],
  aid:[
    [-1,'woundcase27',.916,.936,'aid',1.025],[1,'cot27',-.894,.912],
    [-1,'wardlinen27',-1.238,.891],[1,'cases29',1.358,.883]
  ],
  pack:[
    [-1,'packstall31',0,.968,'pack',.901],[1,'bales28',-.833,.86],[1,'cases29',.769,.897]
  ]
}
export function villageRooms31({p,site,U,V,t,furniture,draw}){
  for(const [side,key,z,scale,id,focus] of rooms[p.trade]){
    const o=prop19(key),f=min(scale,(V-t-.104-abs(z))*2/o.w,(U-t-.982)/o.d)
    const angle=-side*H,x=side*(U-t-.124-o.d*f/2)
    const {q}=furniture(key,x+side*o.v*f,z-side*o.u*f,angle,f)
    draw('plane','smudge',x,.04,z,q.W+.35,q.D+.35,1,0x493e32,q,-H)
    if(id){
      const standing=new T.Vector3(q.X-side*(q.W*.5+.849),0,q.Z)
      const eye=new T.Vector3(q.X-side*q.W*.266,min(q.box.max.y-.081,focus),q.Z)
      site.village31[id]={p,q,eye,standing}
    }
  }
}

// Only empty wall bays in the existing huts. Leave a door-to-door route
// and a metre in front of every opening. The district commits these via
// the late queue so no prior item acquires a new persistent damage id.
function olderHomes(ctx){
  const {site}=ctx
  const old=site.plots.filter(p=>!p.addition28&&(p.style==='hut'||p.school))
  const uses=[
    ['kang31','teahearth27','quiltload29'],['wardlinen27','quiltload29','ration29'],
    ['fuel28','supply27','ricepannier29'],['flatbread29','casks27','ration29'],
    ['rakes28','cases29','ricepannier29'],['sewing28','books27','ration29'],
    ['packstall31','cases29','oilbox29'],['kang31','books27','quiltload29']
  ]
  for(const p of old){
    const wants=p.school?['lesson27','books27','oilbox29']:uses[(p.index*5+1)%uses.length]
    const top=.031
    let count=0
    for(const key of wants){
      const o=prop19(key)
      const f=key==='oilbox29'?1:.91+.027*cos(p.index*3.347)
      const hx=o.d*f/2,hz=o.w*f/2,h=(o.h-o.low)*f
      const xoff=p.hx-p.thickness-.132-hx,zrange=p.hz-p.thickness-.176-hz
      if(xoff-hx<.828||zrange<0)continue
      let found=false
      for(const s of [1,-1]){
        const x=p.x+xoff*s
        for(const u of [-.975,.976,0,.464,-.464,.735,-.735]){
          const z=p.z+u*zrange
          const hull=ctx.rect(x,top,z,2*hx,h,2*hz)
          const keep=hull.clone().expandByVector(new T.Vector3(.13,.016,.13))
          if(p.doors.some(b=>abs(b.x-x)<hx+1.106&&abs(b.z-z)<hz+1.106))continue
          if(site.area.solids.some(b=>!b.disabled&&!b.rayOnly&&b.intersectsBox(keep)))continue
          const q=ctx.addPart(hull,'furniture','oak',p.wood,.921,null,{p,level:0})
          q.model=key;q.village31=true
          move.position.set(x+s*o.v*f,top-o.low*f,z-s*o.u*f)
          move.rotation.set(0,-s*H,0)
          move.scale.setScalar(f)
          move.updateMatrix()
          const rec=site.fabric.add(o.g,o.mat,move.matrix,0xf1e5d6,q)
          ctx.items27.push({p,q,rec,x,y:top,z,k:key,angle:-s*H,scale:f,level:0})
          found=true;count++
          break
        }
        if(found)break
      }
      if(count===2)break
    }
  }
}

const notes=[
 ['交接處','信件　按村分包','送到要回條','三張票　各留一張','別把背面寫滿'],
 ['教室借作救護','窗下留空','送水往西廂','門口莫堆物','有鉛筆的捎來']
]

export function villageYards31(site){
  const ctx=site.extra27,w=apron28(ctx)
  olderHomes(ctx)
  // Street-facing objects sit beyond the five approach lanes. Resolve
  // exact footprints after the legacy blast walls and drying racks.
  const yard=[
    ['roster27',-3.665,6.272,.294,.927,0],
    ['millet31',3.687,2.608,-.269,.973],
    ['quiltload29',-5.218,6.643,.14,.916],
    ['reelcart28',5.971,-1.04,-.261,.936],
    ['bench29',-4.644,12.608,PI-.19,.963],
    ['portage27',4.358,12.58,PI+.092,.946],
    ['roster27',-10.421,-11.821,.319,.911,1],
    ['cot27',-13.701,-11.418,-.37,.908],
    ['cases29',-6.051,-9.761,.491,.923],
    ['fuel28',5.691,-20.791,-.361,.922],
    ['rakes28',-5.844,-20.834,.08,.911],
    ['pickles28',-2.064,-20.882,-.177,.849],
    ['barrowframe29',-11.103,-29.674,H+.106,.861],
    ['corncrib28',11.651,-27.796,-.369,.944],
    ['ricepannier29',9.919,-25.698,.311,.963],
    ['tooljack29',12.32,-8.111,.114,.961],
    ['flatbread29',10.568,13.824,PI+.098,.884],
    ['rushbin29',14.303,10.981,-.49,.876],
    ['casks27',-17.921,3.651,H,.896],
    ['sewing28',-17.995,-12.589,H+.163,.918],
    ['millet31',17.932,-5.536,-H+.067,.873],
    ['packstall31',-17.995,-21.417,H,.923],
    ['quiltload29',17.873,-14.741,-H,.87]
  ]
  for(const [key,x,z,a,f,n]of yard){
    const item=w.place(key,x,z,a,f,{rad:1.688,free:false,pad:.121})
    if(!item||n===undefined)continue
    w.draw(item.q,'plane',chalk({site},notes[n]),item.x+.042*f*sin(a),item.y+1.26*f,
      item.z+.042*f*cos(a),1.232*f,.871*f,1,0xffffff,0,a)
  }
}
