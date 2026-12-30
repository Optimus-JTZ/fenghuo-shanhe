import {addPlot19} from './plots19.js'
import {tileRoof28} from './roofing28.js'
import {masonry29,cutStone29} from './mason29.js'
import {earthFinish28} from './loam28.js'
import {beaten29} from './forecourt29.js'
import {villageRooms31,villageYards31} from './villageFurnish31.js'

// The established village remains the first 21 plots in the damage ledger.
// Narrow eaves either side of the village mill keep the east/west lanes
// and both approaches to the school gate free of static objects.
const yards=[
  ['ticket','收發處',-4.053,-4.782,4.808,3.791,3.913],
  ['wire','接線間',4.184,-4.729,4.843,3.773,4.042],
  ['home','石家院',-4.05,-25.911,5.811,7.833,4.618],
  ['aid','西溝轉送',-11.983,-15.732,5.679,5.619,4.476],
  ['pack','東溝馱運',11.997,-14.434,5.591,4.387,4.192]
]
const {PI,ceil,min,cos}=Math,H=PI*.5
const finishes={
  ticket:[0x574133,0xb4936f,0x4c514a,'desk'],
  wire:[0x3c473f,0x98816c,0x55524e,'relay'],
  home:[0x773d2b,0xbb9265,0x686257,'home'],
  aid:[0x574331,0xbba98b,0x60574f,'ward'],
  pack:[0x6b432a,0x99805d,0x5e5852,'repair']
}
export function layoutsVillage31(site){
  if(site.place!=='railVillage18')return
  site.village31={}
  for(const [trade,name,x,z,w,d,h] of yards){
    addPlot19(site,{trade,name,x,z,w,d,h,style:'village31',angle:0,stories:1,
      newRoof:true,addition28:true,addition31:true,village31:true})
  }
}
export function buildVillage31(kit){
  if(!kit.p.village31)return
  const {site,p,box,draw,element,U,V,rod,attach}=kit
  const [wood,base,paint,use]=finishes[p.trade]
  const eaves=p.h-.163-min(1.32,V*(p.trade==='pack'?.369:.395))
  const t=p.thickness=kit.t=p.trade==='pack'?.226:.304
  Object.assign(p,{use,material:'wall',region27:'fort',wood,tint:base,solidHeight29:eaves-.186})
  const details={...kit,t,eaves,wood,base,paint,rock:masonry29(),stone:cutStone29(),loam:earthFinish28()}
  const panes=[]
  for(const side of [-1,1])for(const axis of [0,1])facade(details,axis,side,panes)
  // The outside tie beams sit on top of the load-bearing end walls.
  const support=U-t*.5
  tileRoof28({...kit,gable28:(q,...a)=>box(details.loam,...a,base,q)},
    {eaves,wall:t,n:3,over:p.trade==='pack'?.519:.455,cap:.157,paint,wood,
     beams:[-support,-.842,.842,support]})
  p.clerestories=panes
  box(details.stone,0,-.174,0,p.w+.034,.355,p.d+.031,0x7c7061,null)
  box(beaten29(),0,.008,0,p.w-.21,.047,p.d-.21,0xd1b690,null)
  const span=p.d-2*t,tiles=ceil(span/.591)
  for(let j=0;j<tiles;j++){
    const z=span*((j+.5)/tiles-.5)
    for(const s of [-1,1])box(details.stone,s*.442,.021,z,.873,.034,span/tiles-.008,
      [0x948574,0x9f9077,0xa79880,0xa9937c][(j+(s>0?1:0))%4],null)
  }
  const h=eaves-.571
  const hook=element('lamp',.541,h,.371,.283,.334,.239,'zinc',0x68533b,{invisible:true,ray:true,strength:.166})
  attach(hook,'oilbox29',.541,h-.182,.371,.364,.562)
  rod(hook,[.541,h+.138,.371],[.541,p.h-.353,.371],.009,'wire',0x3b352a,true)
  site.lamps.push({part:hook,p,level:0,x:p.x+.541,y:h-.018,z:p.z+.371,power:p.trade==='home'?.989:1.196})
  villageRooms31(details)
}
export function outsideVillage31(site){
  if(site.place!=='railVillage18')return
  villageYards31(site)
}

function facade(k,axis,s,panes){
  const {site,p,U,V,t,eaves,wood,base,rock,stone,loam,element,glass,sign,rad,box,draw}=k
  const along=axis?V-t:U,offset=(axis?U:V)-t*.5
  const pos=(u,y,v=0)=>axis?[s*(offset+v),y,u]:[u,y,s*(offset+v)]
  const dim=(a,h,b)=>axis?[b,h,a]:[a,h,b]
  const detail=(q,m,u,y,v,w,h,d,c)=>box(m,...pos(u,y,v),...dim(w,h,d),c,q)
  const facing=axis?s*H:s>0?0:PI
  const house=p.trade==='home',pack=p.trade==='pack',aid=p.trade==='aid'
  const street=!axis&&s===1
  const joint=t*.5
  // Footing, air vent, lintel and window frame all belong to the struck
  // wall section. No trim survives independently if that support collapses.
  function wall(l,r,low,high,role='post'){
    const w=r-l,h=high-low,u=(l+r)/2,y=(high+low)/2
    if(w<.019||h<.018)return
    const post=role==='post'
    const q=element('panel',...pos(u,y),...dim(w,h,t),'wall',base,
      {axis,side:s,wallType:role,bearing:post,strength:post?1.21:.81,invisible:true})
    p.panels.push(q)
    if(post)p.bearings.push(q)
    const rubble=house||pack&&axis||p.trade==='wire'&&!street
    if(rubble)q.rock29=0xdec8a9
    detail(q,rubble?rock:loam,u,y,0,w,h,t,rubble?q.rock29:base)
    if(!low){
      detail(q,rock,u,.248,0,w,.501,t+.063,0xb4a18a)
      const n=ceil(w/.474)
      for(let j=0;j<n;j++){
        const x=l+(j+.5)*w/n
        detail(q,stone,x,.131,joint+.027,w/n-.009,.242,.072,j%2?0x867462:0x98846b)
        detail(q,stone,x,.429,joint+.039,w/n-.008,.086,.123,j%2?0xb29d7c:0x94816d)
      }
    }
    if(post){
      if(pack||street){
        detail(q,'oak',u,y,joint+.011,.09,h,.103,wood)
        for(const h of [.292,2.184])detail(q,'steel',u,h,joint+.018,.109,.05,.114,0x605849)
      }else{
        for(let i=0;i<3;i++){
          const x=u+(rad()-.5)*w*.47
          detail(q,stone,x,.727+rad()*1.889,joint+.007,w*.39,.073+rad()*.073,.021,0x92806b)
        }
      }
    }
    if(high===eaves){
      detail(q,'oak',u,eaves-.131,.074,w,.163,t+.171,wood)
      detail(q,'oak',u,eaves-.038,.115,w,.085,t+.249,0x523927)
      if(!axis){
        const n=ceil(w/.327)
        for(let j=0;j<n;j++)detail(q,'oak',l+(j+.5)*w/n,eaves-.143,joint+.153,.084,.122,.264,0x7d5533)
      }
    }
    return q
  }
  const holes=[]
  if(!axis){
    const gate=pack?1.897:aid?1.719:1.481
    const w=along-gate*.5
    holes.push([0,gate,true])
    for(const u of [-1,1])holes.push([u*(gate*.5+.471*w),.669*w,false])
  }else if(along>2.36){
    for(const u of [-1,1])holes.push([u*along*.481,min(1.406,.591*along),false])
  }else holes.push([0,along*(pack?1.193:.909),false])
  let end=-along
  for(const [u,w,door] of holes.sort((a,b)=>a[0]-b[0])){
    const l=u-w*.5,r=u+w*.5
    const low=door?0:axis&&house?1.336:street?.864:1.081,high=door?(pack?2.394:2.219):2.259
    const y=(high+low)*.5
    wall(end,l,0,eaves)
    const sill=wall(l,r,0,low,'sill')
    const head=wall(l,r,high,eaves,'lintel')
    end=r
    const [X,Y,Z]=p.toWorld(...pos(u,y))
    const opening={p,axis,side:s,level:0,x:X,y:Y,z:Z,dx:axis?s:0,dz:axis?0:s,width:w,low,high,door}
    p.apertures.push(opening);site.portals.push(opening)
    detail(head,'oak',u,high+.071,.061,w+.154,.139,t+.178,wood)
    for(const dx of [-1,1]){
      detail(head,'oak',u+dx*(w*.5-.024),y,.018,.071,high-low+.044,t+.121,wood)
      detail(head,'oak',u+dx*(w*.5+.038),high+.017,.105,.116,.183,t+.167,wood)
    }
    if(door){
      p.doors.push(opening)
      detail(null,stone,u,.021,.043,w+.164,.046,.69,0xa7967b)
      if(street||pack)sign(head,p.label,...pos(u,high+.32,joint+.138),facing,w*.896,.243,wood)
      for(const a of [-1,1]){
        const d=.521,v=a*(w*.5-.021)
        const leaf=element('leaf',...pos(v,y,-.099-d*.5),.059,high-.112,d,'oak',wood,
          {axis:1,side:a,invisible:true,frame:head,strength:.687})
        for(let j=0;j<5;j++)detail(leaf,'oak',v,y,-.099-d*(j+.5)/5,.062,high-.105,d/5-.005,j%2?wood:0x7c5130)
        for(const h of [.263,1.04,high-.269])detail(leaf,'oak',v-.049*a,h,-.099-d*.5,.043,.086,d+.022,0x573b29)
        draw('rim','steel',...pos(v-.083*a,1.004,-.537),.067,.065,.053,0x725c40,leaf,0,H)
      }
    }else{
      detail(sill,stone,u,low-.049,.031,w+.231,.107,t+.249,0x907d68)
      const n=2*ceil(w/.511)
      for(let j=1;j<n;j++)detail(head,'oak',l+j*w/n,y,.041,j===n/2?.051:.024,high-low,.066,wood)
      for(const h of [low+.04,high-.461,high-.249,high-.016]){
        detail(head,'oak',u,h,.037,w,.039,.082,wood)
      }
      for(const a of [-1,1]){
        const g=glass(head,...pos(u+.244*w*a,y,-.011),...dim(.459*w,high-low-.051,.012),axis)
        opening.pane=g;panes.push(g)
      }
      if(street&&house){
        for(let j=0;j<6;j++){
          const xx=l+w*(j+.5)/6,b=high-.336-.132*rad()
          detail(head,'wire',xx,(high+b)*.5,joint+.174,.008,high-b,.008,0x886747)
          for(let m=0;m<4;m++)draw('round','oak',...pos(xx+.027*cos(j+m),b-.064*m,joint+.166),.041,.108,.035,m%3?0xb55630:0x9e3921,head,.09,0,.296*cos(j*2))
        }
      }
    }
  }
  wall(end,along,0,eaves)
}
