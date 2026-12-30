// Span-based collisions for objects with walkable negative space. The
// enclosing box is inertia only. The grid uses the individual live members.
const {abs,min,max,PI,cos,sin}=Math,H=PI/2
function structure(ctx,owner,boxes,angle=0){
  const {site,rect}=ctx
  const {area}=site,source=owner.box
  if(area.solids.at(-1)!==source||area.boxes.at(-1)!==source)throw Error('compound order')
  area.solids.pop();area.boxes.pop()
  const m=owner.records[0].matrix.elements,c=cos(angle),s=sin(angle)
  const shapes=[]
  for(const [u,b,v,w,h,d,kind]of boxes){
    const x=m[12]+u*c+v*s,z=m[14]+v*c-u*s
    const box=rect(x,m[13]+b,z,abs(c*w)+abs(s*d),h,abs(c*d)+abs(s*w))
    Object.defineProperty(box,'disabled',{get(){return owner.broken}})
    box.part19=owner;box.strike=kind||source.strike
    area.boxes.push(box);area.solids.push(box)
    shapes.push(box)
  }
  const nearest=source.min.clone()
  owner.geometry27=shapes
  owner.approach27=(p,out)=>{
    let best=Infinity
    for(const shape of shapes){
      const d=shape.clampPoint(p,nearest).distanceToSquared(p)
      if(d<best){best=d;out.copy(nearest)}
    }
    return out
  }
}
const towers27={
 jiangqiao:[-4.21,-11.824,'北岸給水',0xe2dfda],
 rail18:[4.038,1.146,'機務給水',0xcac1a4],
 railway22:[-12.136,-3.085,'養路水房',0xd8c0b5]
}
function waterTower(ctx,work,plan){
  const [x,z,name,tint]=plan
  const {site,stats}=ctx
  const test=ctx.pick(x,z,1.734,1.837,1.267,true)
  if(!test){stats.unplaced.push(name);return}
  const [X,Z]=test,y=site.y27(X,Z)-.016
  const base=work.solid('scaffold',X,y,Z,0,tint,'iron','steel',2.763,null,[0,0,2.378,3.333,3.272,2.477])
  const pieces=[[0,4.398,0,3.374,.458,3.251]]
  for(const a of [-1,1]){
    pieces.push([a*1.083,2.394,0,.411,2.393,2.571])
    pieces.push([0,2.427,a*1.066,2.219,2.065,.354])
  }
  pieces.push([.223,2.398,-.307,.41,2.401,.407])
  structure(ctx,base,pieces)
  const valve=work.solid('aquavalve',X,y,Z,0,tint,'iron','steel',1.521)
  structure(ctx,valve,[[.224,0,-.306,.477,1.211,.492],[.219,0,.559,.367,1.256,.362],[.218,.554,.49,.519,.684,1.156]])
  const pump=work.solid('aquapipe',X,y,Z,0,tint,'iron','steel',1.271,base,[.223,-.307,1.214,.452,.417,1.164])
  valve.carries27=[pump]
  const ladder=work.solid('aqualadder',X,y,Z,0,tint,'iron','steel',1.217,base,[.452,1.741,.236,.619,.085,5.168])
  const legs=[],braces=[]
  const pierLoad={legs,base}
  // An unsupported gallery tears the remaining lower cleats loose.
  base.loss27=legs
  base.carries27=legs
  pump.pitch27=[.668,.75,2.17]
  ladder.pitch27=[0,1,2.38]
  for(const a of [-1,1]){
    const brace=work.solid('aquastrut',X+1.081*a,y,Z,0,tint,'iron','steel',1.052,null,[0,0,.656,.182,1.773,1.694])
    brace.pitch27=[a,0,1.543]
    braces.push(brace)
    for(const b of [-1,1]){
      const foot=work.solid('aquapile',X+1.08*a,y,Z+b*1.08,0,tint,'iron','steel',2.671)
      structure(ctx,foot,[[0,0,0,.532,.417,.532,'masonry'],[0,.357,0,.333,.581,.381]])
      const leg=work.solid('aqualeg',X+1.08*a,y,Z+b*1.08,0,tint,'iron','steel',2.278)
      structure(ctx,leg,[[0,.939,0,.341,.597,.358],[0,1.536,0,.334,.857,.377]])
      foot.carries27=[leg]
      legs.push(leg)
      leg.pierLoad27=pierLoad
      leg.pitch27=[a*.719,b*.719,2.346]
      leg.carries27=[brace]
    }
  }
  const tank=work.solid('cistern',X,y+4.855,Z,0,tint,'furniture','oak',1.871,base,[0,0,0,2.727,2.761,3.347])
  work.board(tank,name,X,y+6.368,Z+1.432,0,1.018,.351,'','#1d3339','#e8dfc3')
  ctx.claim.push([X,Z,1.68,1.829])
  base.shade27=[X,Z,1.103,1.184,.857,86,122,31]
  site.tower27={X,y,Z,tank,base,legs,braces,pump,ladder}
  work.places.push({kind:'tower',x:X,z:Z,hx:1.686,hz:1.851})
  stats.works++;stats.tower=[X,Z]
}
const pumps27={
 jiangqiao:[4.036,-9.45,PI-.116],
 whRail18:[-9.204,-3.917,PI],
 rail18:[-9.517,-1.71,PI],
 railway22:[4.419,9.109,-H],
 west22:[-4.561,-28.611,H]
}
function waterCrane(ctx,work,plan){
  const [x,z,a]=plan,{site,stats}=ctx
  const test=ctx.pick(x,z,.493,.493,.931,true)
  if(!test){stats.unplaced.push('水鹤');return}
  const [X,Z]=test,y=site.y27(X,Z)-.013
  const k=work.solid('hydrant',X,y,Z,a,0xffffff,'iron','steel',1.839)
  structure(ctx,k,[[0,0,0,.838,.261,.841,'masonry'],[0,.237,0,.471,4.245,.519],[0,.76,.294,.489,.594,.279],[0,1.47,-.289,.571,2.599,.089],
     [1.412,4.341,0,2.912,.443,.359],[2.736,3.556,0,.374,1.028,.383]],a)
  k.shade27=[X,Z,.341,.367,.57,174,165,45]
  ctx.claim.push([X,Z,.447,.447])
  site.crane27={X,Z,y,a,k}
  work.places.push({x:X,z:Z,hx:.47,hz:.47,kind:'spout'})
  stats.works++;stats.spout=[X,Z]
}
const wheels27={
 fields:[-4.328,-8.771,-.18],
 luodian:[11.795,-3.533,-1.121],
 canal:[-4.819,-18.661,.344],
 kiln17:[-12.197,2.642,.923],
 lane17:[11.971,-13.118,-1.616],
 taierzhuang:[4.351,-1.319,.714],
 railVillage18:[-11.891,-2.184,1.173],
 white22:[-12.047,-4.282,.225],
 wall22:[-12.123,2.841,1.179],
 hill24:[-4.242,-10.841,-.507],
 yard22:[4.141,-2.512,-1.619],
 huaiVillage18:[-4.59,-.702,.433],
 inland17:[4.056,1.77,-.18]
}
function well(ctx,work,plan){
  const [x,z,angle]=plan
  const item=ctx.put('windlass',x,z,angle,1,2.047,undefined,true)
  if(!item)return
  const pieces=[[0,.012,0,1.538,.902,1.542,'masonry'],[0,1.733,0,2.084,.295,.358]]
  for(const s of [-1,1])pieces.push([s*.957,0,0,.244,2.194,.276])
  pieces.push([1.296,1.742,.193,.361,.312,.422],[-.67,0,.939,.492,.464,.482])
  structure(ctx,item.q,pieces,angle)
  item.q.strength=1.631
  ctx.stats.works++
}

const onSite27={
  jiangqiao:[['sleeper',-4.2,-24.371,.073],['sleeper',-12.364,-.418,-.216,.927]],
  whRoad18:[['piston',4.263,-18.754,-.256,.912]],
  riverbank24:[['piston',-4.342,-13.121,-.034],['sleeper',12.055,-16.672,.022,.942]],
  north17:[['piston',-11.881,.514,1.555],['sleeper',4.264,-17.143,.137]],
  coast22:[['fishrack',-11.53,-5.631,1.577],['marline',-5.781,-14.271,-.397],['sleeper',11.918,-18.736,-.067,.961],['hamper',4.914,-24.043,.38]],
  rail18:[['sleeper',-4.084,-5.163,-.053]],
  railCut18:[['sleeper',-4.026,-16.551,-.517,.964],['piston',11.716,-.616,.517,.873]],
  railFort18:[['sleeper',4.362,-15.271,-.076],['sleeper',-12.226,5.143,.187]],
  railway22:[['sleeper',-4.031,-11.877,-.108],['piston',11.871,-14.229,.388,.945]],
  west22:[['piston',-4.151,-4.917,.094],['motors',13.947,1.973,-1.565,.996],['piston',13.948,-3.458,-1.594,.894]],
  field24:[['piston',-12.541,-12.601,1.564,.855]],
  yard22:[['sheaves',-12.057,-13.443,.463,1.062],['sheaves',5.073,-18.012,.174,.731]]
}
export function plant27(ctx,work){
  const name=ctx.site.place,stats=ctx.stats
  stats.industry=0
  if(towers27[name])waterTower(ctx,work,towers27[name])
  if(pumps27[name])waterCrane(ctx,work,pumps27[name])
  if(wheels27[name])well(ctx,work,wheels27[name])
  for(const group of onSite27[name]||[]){
    const shape=ctx.put(...group)
    if(!shape)continue
    stats.industry++
  }
}
