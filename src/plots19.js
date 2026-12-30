import {fallingCloth20} from './cloth20.js'
// Capture individual storefronts while the historical streets are laid out.
// Keep the original roof, its irregular tiled ridges, and upper trim. Replace
// the solid extrusion at ground level with an actual plan. The original
// generator still consumes all its random numbers, preserving adjacent plots.
const {abs,min,max,round,sin,cos,PI}=Math
const half=PI*.5
export function footprint19(root,plan,draw){
  const site=root?.userData?.site19
  if(!site||plan.skip||abs(plan.x)>28||plan.z< -31.2||plan.z>21.6)return draw()
  const place=site.place
  const {x,z,w,d,h,style}=plan
  if(place==='fields'&&(abs(z)<7||z< -25)||place==='canal'&&abs(x)>18||
     place==='railVillage18'&&z>14&&abs(x)>12||place==='bridge'&&abs(x)>17&&abs(z)<6.9)return draw()
  if(w<2||d<2||h<1.85||!Number.isFinite(h+w+d+x+z))throw Error('Invalid plot '+[place,x,z,w,d,h])
  const keep=[]
  site.current=plan
  root.userData.capture19=(g,m,tmp,color)=>{
    const y=tmp.position.y
    // The support frame will drive these meshes when a roof section gives way.
    if(!plan.newRoof&&y>=h-.14&&tmp.scale.y<h*.87){
      keep.push({geo:g,mat:m,matrix:tmp.matrix.clone(),color})
    }
    return true
  }
  try{draw()}finally{site.current=null;root.userData.capture19=null}
  plan.roof=keep
  addPlot19(site,plan)
}
export function addPlot19(site,p){
  const {x,z,w,d,h}=p
  p.index=site.plots.length;p.place=site.place
  p.angle=p.angle||0
  p.c=round(cos(p.angle));p.s=round(sin(p.angle))
  p.hx=.5*(abs(p.c)*w+abs(p.s)*d)
  p.hz=.5*(abs(p.c)*d+abs(p.s)*w)
  p.roof=p.roof||[]
  p.toWorld=(u,y,v)=>[x+u*p.c+v*p.s,y,z-u*p.s+v*p.c]
  p.u=(X,Z)=>(X-x)*p.c-(Z-z)*p.s
  p.v=(X,Z)=>(X-x)*p.s+(Z-z)*p.c
  p.hash=(Math.imul(round(x*100),14237)^Math.imul(round(z*100),137)^w*2126^h*1961)>>>0
  // Large bays have a real return passage beside their stairs.
  const n=Math.min(4,Math.max(1,p.stories||Math.floor(h/2.73)))
  p.levels=n>1&&w>=3.6&&d>=5.38?n:1
  p.rise=h/p.levels
  p.left=abs(x)>19&&z<13&&p.c?Math.sign(x)*p.c:p.hash%2?-1:1
  p.entrance=Math.sign(x)?-Math.sign(x):1
  site.plots.push(p)
}
export function extraPlots19(site){
  const insert=(x,z,w,d,h,angle,style,name,stories=1)=>addPlot19(site,{x,z,w,d,h,angle,style,name,newRoof:true,stories})
  switch(site.place){
    case 'whBank18':
      insert(-12.12,8.14,4.96,4.74,3.47,half,'river','水腳行')
      insert(12.21,8.11,5.21,4.62,3.32,-half,'clinic','江岸救護')
      break
    case 'railCut18':
      // The three tents leave the slopes available to cover approaches.
      break
    case 'fields':
      insert(-12.66,-20.76,4.18,5.12,2.94,0,'farm','')
      insert(12.5,-20.76,4.18,4.86,3.13,0,'clinic','')
      break
  }
}
export function plotBoundary19(root,block){
  return (x,z,w,d,h,b=0)=>{
    const current=root.userData.site19?.current
    if(current&&Math.abs(current.x-x)<.12&&Math.abs(current.z-z)<.12&&w>1.5&&d>1.5)return null
    return block(x,z,w,d,h,b)
  }
}

// Ornamental parts outside a storefront belong to the nearest surviving
// pier, including their transparent glass and emissive sprites.
export function link19(root,x,y,z,type,draw){
  const site=root?.userData?.site19
  if(!site)return draw()
  let target=null,best=2.4
  for(const p of site.plots){
    const d=Math.hypot(Math.max(0,Math.abs(x-p.x)-p.hx),Math.max(0,Math.abs(z-p.z)-p.hz))
    if(d<best){target=p;best=d}
  }
  if(!target)return draw()
  const items=[],before=root.userData.capture19,total=root.children.length
  root.userData.capture19=(geo,mat,tmp,color)=>{
    items.push({geo,mat,matrix:tmp.matrix.clone(),color})
    return true
  }
  try{draw()}finally{root.userData.capture19=before}
  const cloth=root.children.slice(total).filter(n=>n.geometry?.attributes?.sway17)
  ;(target.decor19??=[]).push({x,y,z,type,items,cloth})
}
export function ornaments19(site,p){
  if(!p.decor19)return
  for(const {x,y,z,type,items,cloth} of p.decor19){
    let near=null,score=Infinity
    for(const q of p.parts){
      if(q.kind!=='beam'&&q.kind!=='panel')continue
      const dist=q.box.distanceToPoint({x,y,z})
      if(dist<score){near=q;score=dist}
    }
    if(!near)continue
    const holder=site.part(p,'mount',near.level,p.u(x,z),y,p.v(x,z),.262,.51,.28,'oak',0x674538,
      {frame:near,decor:type!=='lamp',ray:true,invisible:true,strength:.115,name19:type})
    for(const el of items)site.fabric.add(el.geo,el.mat,el.matrix,el.color,holder)
    for(const obj of cloth){
      const curtain=fallingCloth20(site,holder,obj)
      ;(site.flags20??=[]).push(curtain)
      ;(holder.curtains20??=[]).push(curtain)
    }
  }
}
