import {southTrades30} from './southTrades30.js'
import {apron28} from './apron28.js'
import {masonry29,cutStone29} from './mason29.js'
import {shed29} from './forecourt29.js'
import {waterJar30} from './southGoods30.js'

const {abs,cos,sin,max,ceil,PI}=Math,H=PI*.5
const oak=0x744e2d,dark=0x523620,reed=0xc09c6b,iron=0x625c53
const quayTint=[0x9d8974,0x9e9182,0x837766,0xb6a389,0x81786d]
const shade=rand=>quayTint[~~(rand()*quayTint.length)]

// The earlier levee silhouette descended to the water in front of the old
// five river houses. Their doors were navigable over a missing surface.
// Cut the earth flush at the rear alley, continue the ground under those
// houses, and add actual masonry out to the edge. The boat channel remains.
function foundation(w,landing){
  const {site,box,draw,rand}=w
  const {area}=site
  const x0=landing?-33.46:-28.77,x1=landing?-19.96:29.08
  const z0=landing?-30.982:13.655,z1=landing?-13.509:26.621
  const width=x1-x0,depth=z1-z0,x=(x0+x1)*.5,z=(z0+z1)*.5
  const stone=masonry29(),cap=cutStone29()
  const surface=landing?'front16Terrain-dujiang':'fort-earth17'
  site.root.traverse(o=>{
    const g=o.geometry
    if(g?.type!=='PlaneGeometry'||g.attributes.position.count<7000||o.material?.customProgramCacheKey?.()!==surface)return
    const pp=g.attributes.position
    for(let i=0;i<pp.count;i++){
      const X=pp.getX(i),Z=pp.getZ(i),Y=pp.getY(i)
      const onQuay=X>x0-.432&&X<x1+.432&&Z>z0-.432&&Z<z1+.432
      if(onQuay){
        pp.setY(i,-.011)
      }else if(!landing){
        // Keep the surface low at the old side doors. Blend the outside
        // berm back in over five metres beyond the playable area.
        const distance=max(abs(X)-29.05,-Z-34.75,Z-26.886)
        if(Y>.019&&distance<13){
          const t=max(0,distance/13)
          // Let the end of the berm fall gradually toward the quay.
          const fade=Z<6?1:Z>17?0:1-(Z-6)/11
          pp.setY(i,-.009+(Y+.009)*t*t*(3-2*t)*fade)
        }
      }
    }
    pp.needsUpdate=true
    g.computeVertexNormals();g.computeBoundingSphere()
  })
  box(null,stone,x,-.832,z,width,1.679,depth,0x8b7865)
  for(const s of [-1,1]){
    // A band of individual coping stones and a chamfered stringcourse
    // conceal neither doorways nor the old rear route.
    const edge=z+s*depth*.5
    const n=ceil(width/.844)
    for(let j=0;j<n;j++){
      const u=x+width*((j+.5)/n-.5)
      box(null,cap,u,-.096,edge,width/n-.009,.219,.467,shade(rand))
    }
    const count=ceil(depth/.962)
    for(let i=0;i<count;i++){
      const u=z+depth*((i+.5)/count-.5)
      box(null,cap,x+s*width*.5,-.092,u,.467,.217,depth/count-.011,shade(rand))
    }
    if(!landing&&s===-1)continue
    for(let i=0;i<width/2.932;i++){
      const u=x0+.837+i*2.932
      draw(null,'tube','oak',u,-.968,edge+.187*s,.139,1.947,.139,dark)
      for(let j=0;j<5;j++)draw(null,'tube','jute',u,-.196+.034*j,edge+.187*s,.162,.032,.162,reed)
    }
  }
  for(const ZZ of landing?[-21.634,-14.053]:[16.823,25.349]){
    const n=ceil(width/1.268)
    for(let j=0;j<n;j++)for(let d=-1;d<=1;d++){
      const X=x+width*((j+.5)/n-.5)
      box(null,cap,X,-.019,ZZ+d*.493,width/n-.013,.081,.481,shade(rand))
    }
  }
  if(landing){
    // Follow the actual shoreline instead of treating the entire river
    // west of the landing as an invisible walkable rectangle.
    const before=area.allowed19
    area.allowed19=(X,Z)=>before(X,Z)&&(X>=-16.5||
      (X<=x1&&Z>z0&&Z<z1)||site.y27(X,Z)>-.137)
  }
}
function piece(w,name,x,z,W,D,h,m='oak',strength=.841,kind='furniture'){
  const {ctx,site,stats}=w
  const y=site.y27(x,z)-.011
  const q=ctx.addPart(ctx.rect(x,y,z,W,h,D),kind,m,m==='steel'?iron:oak,strength)
  q.model=name;q.open28=true;q.south30=true
  stats.pieces.push(q)
  ctx.claim.push([x,z,W*.5,D*.5])
  return q
}
function cable(w,q,a,b,sag,radius=.014,tone=reed){
  let previous=a
  for(let i=1;i<=12;i++){
    const t=i/12
    const next=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*sag,a[2]+(b[2]-a[2])*t]
    w.rod(q,previous,next,radius,'jute',tone);previous=next
  }
}
// A human powered windlass drawn sideways along the beach. The turning
// square, rope wraps, timber shoes and tarred iron bands sit on one bed.
function capstan(w,x,z){
  const {box,rod,draw}=w
  const q=piece(w,'mooring30',x,z,2.121,1.081,1.21)
  const y=q.box.min.y
  for(const side of [-1,1]){
    const X=x+.713*side
    box(q,'oak',X,y+.098,z,.237,.206,1.036,dark)
    box(q,'oak',X,y+.646,z,.221,1.079,.223,oak)
    for(const k of [-1,1])rod(q,[X,y+.169,z+.426*k],[X,y+.804,z],.107,'oak',oak,true)
    for(const h of [.217,.987,1.106])box(q,'zinc',X,h+y,z,.247,.079,.252,iron)
    draw(q,'tube','steel',X,y+.803,z,.111,.451,.111,iron,0,0,H)
    draw(q,'tube','oak',x+.512*side,y+.803,z,.278,.074,.278,dark,0,0,H)
    for(const a of [0,PI/4]){
      const dy=.417*sin(2*a+side*.348),dz=.417*cos(2*a+side*.348)
      rod(q,[x+.918*side,y+.803-dy,z-dz],[x+.918*side,y+.803+dy,z+dz],.031,'oak',0x957043)
    }
  }
  draw(q,'tube','oak',x,y+.803,z,.147,1.174,.147,oak,0,0,H)
  for(let i=0;i<25;i++)draw(q,'rim','jute',x+(i-12)*.037,y+.803,z,.205,.205,.206,i%4?reed:0x9b835f,0,H)
  for(let i=0;i<12;i++)draw(q,'rim','jute',x+.032*cos(i*1.33),y+.049+.018*i,z+.235,.273,.28,.234,0xa68553,H+.03*sin(i))
  cable(w,q,[x+.226,y+.768,z+.189],[x+.131,y+.26,z+.416],.076,.018)
  return q
}
// A gang of reed floats, wooden sinkers and diamond knots. Two posts
// drive the span's destruction. It catches the player's body while
// allowing shots through its open weave. Either post releases the mesh.
function net(w,x,z,width){
  const {ctx,box,draw,rod,rand}=w
  const y=w.site.y27(x,z),height=2.201
  const head=ctx.addPart(ctx.rect(x,y+.311,z,width-.212,height-.301,.138),'item','jute',reed,.334)
  head.box.walkOnly19=true
  head.model='netline30'
  const legs=[],link={base:head,legs}
  for(const s of [-1,1]){
    const X=x+width*.5*s
    const q=piece(w,'netpole30',X,z,.208,.218,2.391)
    q.pierLoad27=link;q.carries27=[head];legs.push(q)
    draw(q,'tube','oak',X,y+1.144,z,.086,2.484,.086,0x8a6242)
    for(let j=0;j<7;j++)draw(q,'tube','jute',X,y+height-.087+.025*j,z,.116,.023,.116,reed)
    box(q,'zinc',X,y+.304,z,.171,.136,.182,iron)
  }
  head.loss27=legs
  const point=(i,j)=>[x+i*width/20,y+height-j*.139-(1-(i/10)**2)*(.26+.024*j),z+.093*sin(i*.61+j*.26)]
  for(let j=0;j<10;j++)for(let i=-10+j%2;i<=10;i+=2){
    const a=point(i,j)
    for(let s of [-1,1])if(abs(i+s)<=10)rod(head,a,point(i+s,j+1),.0064,'jute',0x8b7351)
    if(!j){
      draw(head,'conic','oak',...a,.036,.108,.036,0xcc9755,0,0,H)
      if(i!==10)rod(head,a,point(i+2,0),.016,'jute',reed)
    }
    if(j===9&&i%3!==1)draw(head,'round','zinc',...a,.037,.056,.034,0x837664)
  }
  for(let i=0;i<12;i++)draw(head,'rim','jute',x+.331,y+1.837-i*.018,z+.078,.197,.223,.178,0x988164,.663+rand()*.086)
  ctx.claim.push([x,z,width*.51,.132])
}
function post(w,x,z,h=1.072){
  const {draw,rod}=w
  const q=piece(w,'painter30',x,z,.315,.331,h,'oak',.985)
  const y=q.box.min.y
  draw(q,'tube','oak',x,y+h*.492,z,.121,h*1.083,.129,dark)
  for(let j=0;j<8;j++)draw(q,'tube','jute',x,y+h-.417+j*.035,z,.143,.031,.149,reed)
  rod(q,[x-.248,y+h-.108,z],[x+.248,y+h-.108,z],.041,'steel',iron)
  return q
}
function screen(w,x,z,along=false,blank=true){
  const {box,draw,rod}=w
  const length=2.879
  const q=piece(w,'screen30',x,z,along?.368:length,along?length:.368,1.465,'oak',.72,'revetment')
  const y=q.box.min.y
  const to=(u,h,v=0)=>along?[x+v,y+h,z+u]:[x+u,y+h,z+v]
  for(const s of [-1,1]){
    draw(q,'tube','oak',...to(s*1.343,.738),.073,1.547,.071,oak)
    for(let i=0;i<5;i++)draw(q,'tube','jute',...to(s*1.343,1.253+i*.033),.102,.033,.103,reed)
    rod(q,to(-1.429,s>0?1.309:.247),to(1.429,s>0?1.337:.258),.052,'oak',dark)
  }
  for(let j=0;j<26;j++){
    const u=(j-12.5)*.098
    const v=j%2?.064:-.064
    rod(q,to(u,.046,v),to(u+.024,1.473+.028*sin(j),v),.049,'oak',j%4===0?0xbd905d:0x937449)
  }
  for(const h of [.317,.881,1.267])for(let i=0;i<25;i++){
    const u=(i-12.5)*.098
    const v=i%2?.049:-.049
    rod(q,to(u,h,v),to(u+.098,h,-v),.024,'jute',0xa38559)
  }
  if(blank)box(q,'linen',...to(-.597,1.033,.153),along?.017:.873,.621,along?.873:.017,0xdad0b4)
}
function pot(w,x,z,scale=1,colour=0x75523b){
  const q=piece(w,'waterPot30',x,z,.579*scale,.579*scale,.723*scale,'slate',.426)
  waterJar30(w,q,x,q.box.min.y+.018,z,scale,colour)
}
function sluice(w,x,z,span,along=false){
  const {site,box,rand}=w
  const count=ceil(span/.779),pitch=span/count,rock=cutStone29()
  const e=(u,h,v=0)=>along?[x+v,h,z+u]:[x+u,h,z+v]
  const size=(a,h,b)=>along?[b,h,a]:[a,h,b]
  for(let i=0;i<count;i++){
    const u=(i+.5-count*.5)*pitch
    const [X,Y,Z]=e(u,0,0),y=site.y27(X,Z)
    box(null,'slate',X,y+.009,Z,...size(pitch+.011,.021,.288),0x41352b)
    for(const side of [-1,1])box(null,rock,...e(u,y+.021,side*.143),...size(pitch-.012,.059,.112),shade(rand))
    if(i%4===1)for(let j=-2;j<=2;j++)box(null,'zinc',...e(u+j*.106,y+.029),...size(.061,.045,.324),0x73523a)
  }
}
function beach(w){
  const {place,bank}=w
  bank(3.916,-18.161,false,4.331,1.07,true)
  bank(-18.211,-18.729,true,5.313,.871,true)
  bank(17.486,-24.624,true,4.713,1.132,false)
  bank(12.593,-1.716,false,4.216,.943,true)
  net(w,3.98,3.11,3.935)
  screen(w,-4.112,-7.28)
  screen(w,4.122,-26.687,true,false)
  capstan(w,11.972,1.751)
  capstan(w,-18.153,-6.212)
  post(w,10.12,10.953)
  post(w,13.941,11.971)
  post(w,-17.537,4.716,.886)
  post(w,-15.076,7.55,.916)
  pot(w,-10.054,-12.575,.989,0x3b413d)
  pot(w,-13.983,-12.752,.841)
  pot(w,20.377,6.175,.817)
  const cargo=[
    ['skiff28',12.318,7.382,.036,1],
    ['fishrack27',-3.608,1.566,-.134,.982],
    ['traps28',-4.021,3.878,.057,.875],
    ['hamper27',2.594,2.332,-.146,.931],
    ['marline27',5.217,2.142,-.383,.942],
    ['casks27',4.67,-5.609,.18,1.081],
    ['marline27',11.316,-4.3,-.17,.967],
    ['portage27',3.941,-16.114,-.087,.964],
    ['balance29',-3.668,-19.965,-.135,.913],
    ['traps28',-17.521,-9.398,.294,.872],
    ['casks27',-17.481,-23.604,.19,1],
    ['barrow27',4.331,-30.49,-.118,1],
    ['bales28',12.365,-30.106,.214,1],
    ['caulk28',-4.221,-12.019,-.103,.986],
    ['hamper27',-10.141,6.142,-.421,.942],
    ['supply27',17.829,-9.121,H,.91],
    ['traps28',17.831,-13.586,H,.879],
    ['marline27',14.663,8.549,0,1],
    ['wattle28',-18.171,-14.95,H,1],
    ['pickles28',-28.706,-21.796,.019,.828]
  ]
  for(const [key,x,z,r,s]of cargo)place(key,x,z,r,s,{rad:.528})
  shed29(w,4.224,-30.391,4.848,4.961,3.411,'school','支前轉運','南　岸')
  for(const X of [-6.458,6.637])sluice(w,X,-14.392,7.182,true)
  sluice(w,-17.344,-20.292,10.867,true)
  sluice(w,19.429,-14.99,12.431,true)
}
function town(w){
  const {place,bank}=w
  bank(11.894,-14.82,false,4.112,.988,true)
  bank(-4.214,-10.358,false,4.338,1.067,true)
  bank(4.358,12.414,false,4.331,.947,false)
  bank(3.871,-19.821,false,4.218,.782,true)
  screen(w,-3.912,-28.598,false,false)
  screen(w,11.647,2.553,true)
  screen(w,11.917,14.71,false,false)
  screen(w,-17.619,-6.098,true)
  pot(w,-13.187,6.021,1.281,0x443f38)
  pot(w,-10.211,-3.751,.871)
  pot(w,10.295,3.582,.971)
  pot(w,-5.952,-14.925,.924)
  pot(w,-5.035,-14.667,.79,0x525047)
  pot(w,26.151,14.133,1.017,0x253d4d)
  const cargo=[
    ['bales28',24.573,13.981,.005,.823],
    ['rolls28',22.543,13.896,.034,.94],
    ['wattle28',-21.336,13.854,.005,.866],
    ['herbs27',-17.479,-13.821,H,.957],
    ['fuel28',-17.398,.705,H,.964],
    ['rakes28',17.692,4.707,-H,.984],
    ['barrow27',17.634,-17.628,.134,.968],
    ['corncrib28',12.111,-29.728,0,.837],
    ['wattle28',4.069,-29.43,0,.993],
    ['winnow27',-12.447,-27.291,-.067,.914],
    ['runner28',-11.918,-31.017,.068,.866],
    ['pickles28',-3.917,-30.687,-.071,.887],
    ['gruel27',-3.583,-12.704,.113,.984],
    ['portage27',3.871,-17.181,-.051,1.019],
    ['pickles28',-3.575,2.669,.202,.912],
    ['traps28',4.169,14.275,.086,.872],
    ['reelcart28',-12.906,8.756,H,.866],
    ['supply27',4.782,-8.723,.111,.889],
    ['ration29',-2.235,9.155,.308,1.091],
    ['bales28',11.799,12.479,-.013,.814],
    ['fuel28',-11.031,4.422,H,.863],
    ['paddy27',12.621,-12.86,.073,.929],
    ['casks27',-17.451,-29.038,H,.966],
    ['steamer27',4.323,-5.876,.103,.918]
  ]
  for(const [key,x,z,r,s]of cargo)place(key,x,z,r,s,{rad:.637})
  shed29(w,-11.75,-30.697,5.038,4.576,3.246,'school','石碾坊','堤　西')
  for(const X of [-17.109,17.081])sluice(w,X,-13.292,38.135,true)
  for(const X of [-6.75,6.689])sluice(w,X,-15.77,12.193,true)
}
// Keep ragged edges on the same breakable span as the facing brick.
// Loose flakes are already on the ground and stay after a breach.
function mortar(w,q){
  const {draw,box,rand,site}=w
  const along=q.W<q.D,span=along?q.D:q.W,width=along?q.W:q.D
  const to=(u,h,v)=>along?[q.X+v,h,q.Z+u]:[q.X+u,h,q.Z+v]
  const dim=(u,h,v)=>along?[v,h,u]:[u,h,v]
  const y=q.box.min.y,h=q.box.max.y,cap=cutStone29()
  if(q.records[0]?.batch.mat===site.fabric.m.brick){
    q.records[0].color.setHex([0x89786d,0x928171,0x887b72,0x948577][~~(rand()*4)])
  }
  for(const side of [-1,1]){
    const n=3+~~(rand()*4)
    const u0=(rand()-.5)*span*.491
    for(let j=0;j<n;j++){
      const u=u0+.147*(j%3-1),v=side*(width*.5+.007)
      const Y=h-.096-.079*~~(j/3)
      box(q,cap,...to(u,Y,v),...dim(.135,.063,.038+rand()*.018),shade(rand))
    }
    const base=side*(width*.5+.167)
    for(let j=0;j<5;j++){
      const [x,,z]=to((rand()-.5)*span,0,base+side*rand()*.242)
      const Y=site.y27(x,z)
      if(Y<-.107||Y>.116)continue
      const r=.021+.056*rand()
      draw(null,'chip','dust',x,Y+r*.236,z,r*1.64,r*.526,r*.898,j%2?0x98634b:0xa29586,
        .215*rand(),rand()*PI,.137*rand())
    }
  }
  for(let i=0;i<3;i++){
    const u=span*(i-1)/3
    box(q,cap,...to(u,y+.147,0),...dim(span/3-.014,.194,width+.152),shade(rand))
  }
}
export function southStreet30(ctx){
  const w=apron28(ctx)
  const landing=ctx.site.place==='dujiang'
  foundation(w,landing)
  southTrades30(w)
  if(landing)beach(w)
  else town(w)
  // Include new work areas in the shared grass/threshold clearance pass.
  for(const b of w.stats.pieces){
    if(b.bank28)mortar(w,b)
    // Revetments disintegrate in sections. They are works, not movable
    // wooden crates that would be expected to settle in one piece.
    if(b.kind==='revetment')ctx.works.push({kind:'revetment',x:b.X,z:b.Z,hx:b.W*.5,hz:b.D*.5,q:b})
    else ctx.objects.push({x:b.X,z:b.Z,w:b.W,d:b.D,q:b,key:b.model,rec:b.records[0]})
  }
}
