import * as T from '../vendor/three.module.js'
const {max,min,sin,cos,sqrt}=Math
const cache=new WeakMap(),V=T.Vector3,inv=new T.Quaternion()
const a=new V(),b=new V(),seg=new V(),to=new V()
const ring=15,rows=48
// The sling is a closed-edge ribbon. Keep its vertices in the same gun
// material / draw call, including two selvages and a worn lift at the tab.
export function sling16(g,leather,end){
  const begin=g.p.length
  g.strap(leather,[[.036,-.102,.097],[.049,-.144,.156],[.044,-.173,.297],
    [.033,-.195,.443],[.009,-.19,.642],[-.009,-.153,end-.315],[0,-.04,end-.166]],.021,.0047,rows)
  const finish=g.p.length
  for(let i=0;i<=rows;i++)for(let k=0;k<ring;k++){
    const j=begin+3*(ring*i+k),fade=sin(Math.PI*i/rows)
    const light=(k===1||k===3||k===11||k===13?1.39:k===7?.71:.95)+.173*sin(i*1.74+k)+.31*fade
    g.c[j]*=light;g.c[j+1]*=light;g.c[j+2]*=light
  }
  // Butt swivel pivots outside the hand rather than through it.
  g.line(0x85755a,[.001,-.106,.099],[.037,-.104,.099],.0028)
  for(const t of [-1,1])g.line(0x7b7156,[.012,-.109,.099+.011*t],[.036,-.103,.099+.011*t],.0022)
  g.line(0x7d785f,[.036,-.103,.088],[.036,-.103,.11],.0024)
  g.strap(0x54381f,[[.036,-.101,.09],[.036,-.11,.097],[.04,-.116,.117],[.04,-.123,.127]],.018,.005,11)
  g.oval(0x987447,.037,-.115,.109,.0033,.0026,.0033)
  return [begin,finish]
}
function personal(mesh){
  const src=mesh.geometry
  const [first,stop]=src.userData.sling16
  const g=new T.BufferGeometry()
  for(const [name,att] of Object.entries(src.attributes)){
    g.setAttribute(name,name==='position'||name==='normal'?att.clone().setUsage(T.DynamicDrawUsage):att)
  }
  g.setIndex(src.index)
  g.boundingSphere=src.boundingSphere.clone();g.boundingSphere.radius+=.108
  g.userData={...src.userData}
  const profile=new Float32Array((rows+1)*3),p=src.attributes.position.array
  for(let i=0;i<=rows;i++){
    const j=first+3*ring*i
    for(let k=0;k<3;k++)profile[i*3+k]=(p[j+k]+p[j+k+3*7])*.5
  }
  const record={src,g,first,stop,profile,shift:new Float32Array(rows+1),last:new Float32Array(rows+1)}
  // The same actor may change rifles between campaigns. Remember both
  // immutable geometry and its live ribbon, and never reuse one on the other.
  let rigs=cache.get(mesh)
  if(!rigs)cache.set(mesh,rigs=new WeakMap())
  rigs.set(src,record);rigs.set(g,record)
  return record
}

// Constraint pass in receiver space. This keeps the leather outside both
// forearms, even when their aim animation changes rapidly. Arm anchors are
// live IK results. Only the ribbon's small contiguous buffer is rewritten.
export function followSling16(gun,limbs,load,time,move,roll,impact){
  if(!gun.geometry.userData.sling16)return
  const bank=cache.get(gun)?.get(gun.geometry)||personal(gun)
  const {src,g,first,stop,profile,shift,last}=bank
  gun.geometry=g
  const p=src.attributes.position.array,n=src.attributes.normal.array
  const out=g.attributes.position.array,normal=g.attributes.normal.array
  if(load<=0&&last[12]===0)return
  const breeze=.009*sin(time*2.31)+.053*move*sin(time*6.33)+.024*roll+.02*impact
  for(let i=0;i<=rows;i++)shift[i]=breeze*sin(Math.PI*i/rows)
  inv.copy(gun.quaternion).invert()
  if(load>0)for(const limb of limbs){
    a.copy(limb.fore.position).sub(gun.position).applyQuaternion(inv)
    b.copy(limb.palm.position).sub(gun.position).applyQuaternion(inv)
    seg.subVectors(b,a)
    const inverse=1/max(1e-6,seg.lengthSq())
    const sign=limb.s<0?1:-1
    for(let j=0;j<2;j++)for(let i=1;i<rows;i++){
      to.fromArray(profile,i*3).sub(a);to.x+=shift[i]
      const t=min(1,max(0,to.dot(seg)*inverse))
      to.addScaledVector(seg,-t)
      const r=.083-.012*t
      const d=r*r-to.y*to.y-to.z*to.z
      if(d<=0||to.x*to.x>=d)continue
      const delta=sign*sqrt(d)-to.x
      // Carry the required clearance into neighbouring sections rather
      // than introducing a single kink at the contact vertex.
      for(let o=-5;o<=5;o++){
        const k=i+o
        if(k<=0||k>=rows)continue
        const base=shift[i]+delta-sign*.0025*o*o
        if(sign*(base-shift[k])>0)shift[k]=base
      }
    }
  }
  let changed=false
  for(let i=0;i<=rows;i++){
    const v=shift[i]*load
    if(Math.abs(v-last[i])>.00008)changed=true
    shift[i]=v
  }
  if(!changed)return
  last.set(shift)
  for(let i=0;i<=rows;i++){
    const lo=max(0,i-1),hi=min(rows,i+1)
    const sx=(shift[hi]-shift[lo])/max(.003,profile[hi*3+2]-profile[lo*3+2])
    const c=1/sqrt(1+sx*sx),s=sx*c
    for(let k=0;k<ring;k++){
      const j=first+3*(ring*i+k)
      out[j]=p[j]+shift[i]
      normal[j]=c*n[j]+s*n[j+2];normal[j+2]=c*n[j+2]-s*n[j]
    }
  }
  for(const att of [g.attributes.position,g.attributes.normal]){
    att.clearUpdateRanges();att.addUpdateRange(first,stop-first);att.needsUpdate=true
  }
}
