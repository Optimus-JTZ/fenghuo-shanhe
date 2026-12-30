import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'

const {sin,cos,abs,PI}=Math,H=PI*.5
const brown=0x735036,dark=0x432d21,indigo=0x314d57
const vessels=new Map()
// Wheel-thrown rims. The inner and outer curves are separate: the
// containers remain hollow when seen from above. Units are metres.
const profile={
  jar:[[.001,0],[.193,0],[.199,.018],[.20,.064],[.224,.156],[.27,.394],[.288,.552],
    [.286,.594],[.278,.643],[.263,.667],[.282,.69],[.28,.712],[.247,.716],[.241,.696],
    [.246,.675],[.26,.611],[.264,.541],[.247,.424],[.194,.118],[.177,.056],[.001,.051]],
  lantern:[[.001,-.234],[.118,-.23],[.135,-.211],[.181,-.141],[.197,-.066],[.199,.047],
    [.18,.145],[.137,.213],[.111,.23],[.001,.23]],
  vat:[[.001,0],[.299,0],[.313,.025],[.344,.309],[.377,.507],[.386,.566],[.386,.62],[.352,.635],
    [.323,.622],[.32,.601],[.332,.579],[.324,.521],[.305,.352],[.27,.089],[.001,.069]]
}
function turned(shape){
  if(vessels.has(shape))return vessels.get(shape)
  const mesh=new T.LatheGeometry(profile[shape].map(([r,y])=>new T.Vector2(r,y)),28)
  mesh.name='南岸 · '+({jar:'水缸',lantern:'竹骨灯',vat:'浸蜡缸'})[shape]
  vessels.set(shape,mesh)
  return mesh
}
function jar30(draw,q,x,y,z,s,paint){
  draw(turned('jar'),'ceramic',x,y,z,s,s,s,paint,q)
  for(const h of [.562,.592])draw('rim','ceramic',x,y+h*s,z,.291*s,.291*s,.072*s,0x453329,q,H)
  draw('tube','slate',x,y+.065*s,z,.178*s,.001,.178*s,0x392c22,q)
}
export function waterJar30(w,q,x,y,z,s,paint){
  jar30((g,m,x,y,z,W,h,d,c,q,rx)=>w.draw(q,g,m,x,y,z,W,h,d,c,rx),q,x,y,z,s,paint)
}
// The reed hoops lie on the paper, including the curve under each cap.
// The fixture and small local light share the same breakable support.
function lantern(k,x,y,z,ceiling,scale,tint){
  const {p,site,element,draw,rod}=k
  const frame=p.parts.find(q=>q.kind==='beam'&&(z<1?q.axis===1&&abs(q.x-x)<.01:q.axis===0&&q.side===1))||p.decks.find(q=>q.z>0&&q.x>0)
  const q=element('lamp',x,y,z,.392*scale,.513*scale,.392*scale,'paper',tint,
    {ray:true,invisible:true,frame,strength:.09})
  draw(turned('lantern'),'paper',x,y,z,scale,scale,scale,tint,q)
  for(let j=0;j<10;j++){
    const angle=2*PI*j/10
    let last=null
    for(const [radius,h] of profile.lantern.slice(1,-1)){
      const to=[x+cos(angle)*(radius+.002)*scale,y+h*scale,z+sin(angle)*(radius+.002)*scale]
      if(last)rod(q,last,to,.004*scale,'oak',0xb08247,true)
      last=to
    }
  }
  for(const sign of [-1,1]){
    draw('tube','oak',x,y+sign*.229*scale,z,.136*scale,.043*scale,.136*scale,dark,q)
    draw('tube','zinc',x,y+sign*.258*scale,z,.098*scale,.022*scale,.098*scale,0xa38251,q)
  }
  draw('tube','shine',x,y-.274*scale,z,.067*scale,.009*scale,.067*scale,0xffc060,q)
  draw('rim','wire',x,y+.315*scale,z,.048*scale,.064*scale,.052*scale,0x9c8849,q)
  rod(q,[x,y+.357*scale,z],[x,ceiling,z],.008,'wire',0x745139,true)
  site.lamps.push({p,part:q,level:0,x:p.x+x,z:p.z+z,y,power:1.442*scale})
}
// Positions refer to centres of the measured footprint. The pivots on
// the actual meshes can be offset by several tens of centimetres.
function bay(k,key,x,z,yaw=0,s=1,tone=0xfff7ea,iron=false){
  const o=prop19(key),c=cos(yaw),u=sin(yaw)
  const {q}=k.furniture(key,x-s*(o.u*c+o.v*u),z-s*(o.v*c-o.u),yaw,s,tone,iron?'steel':'oak',iron?1.271:.874)
  return q
}
function loose(k,key,owner,x,y,z,yaw=0,s=1,tone=0xffffff){
  const m=prop19(key),a=sin(yaw),b=cos(yaw)
  k.attach(owner,key,x-s*(b*m.u+a*m.v),y-s*m.low,z-s*(b*m.v-a*m.u),yaw,s,tone)
}
function custom(k,key,x,z,W,h,D,mat='oak',strength=.766){
  const q=k.element('furniture',x,.038+h*.5,z,W,h,D,mat,brown,{strength,invisible:true})
  q.model=key
  k.p.furniture.push(q)
  return q
}
// Pegged board linking outfits and oars by wooden tally. No names or
// numbers are painted on a wall behind breakable slats.
function tally(k,x,z,label){
  const {box,draw,rod,sign,rad}=k
  const q=custom(k,'boatMarks30',x,z,1.441,1.871,.422)
  for(const s of [-1,1]){
    const X=x+.636*s
    box('oak',X,.956,z,.089,1.842,.102,brown,q)
    box('oak',X,.081,z,.133,.092,.413,dark,q)
    rod(q,[X,.372,z],[X,.09,z+.166],.052,'oak',brown)
  }
  box('oak',x,1.221,z-.039,1.338,.766,.048,0x72563f,q)
  for(let j=0;j<7;j++){
    const X=x+(j-3)*.175
    box('oak',X,1.223,z,.167,.724,.051,j%2?0x62402e:0x805635,q)
    for(const y of [1.179,1.513]){
      draw('tube','zinc',X,y,z+.061,.012,.101,.012,0xa1815c,q,H)
      if(rad()<.231)continue
      const a=.194*(rad()-.5),U=X+.119*sin(a),B=y-.155*cos(a)
      draw('rim','jute',X,y-.032,z+.088,.024,.046,.032,0xc39d63,q)
      box('oak',U,B,z+.088,.085,.201,.014,0xd5bd88,q,0,0,a)
      for(let i=0;i<1+(j%3);i++)box('oak',U-.007-i*.002,B+.036-.023*i,z+.098,.033,.007,.006,dark,q,0,0,a-.081)
      box('linen',U,B-.074,z+.099,.085,.029,.008,j%3===1?0x8d331f:indigo,q,0,0,a)
    }
  }
  sign(q,label,x,1.762,z+.046,0,1.036,.218,dark)
  return q
}
function waxTable(k,x,z){
  const {box,draw,rod,rad}=k
  const q=custom(k,'dipFrame30',x,z,.898,2.167,2.351)
  const copper=0x975536,ivory=0xe5c782
  for(const s of [-1,1]){
    const Z=z+s*1.073
    box('oak',x,1.073,Z,.103,2.074,.093,dark,q)
    box('oak',x,.096,Z,.862,.111,.155,brown,q)
    box('steel',x,.282,Z,.124,.109,.123,copper,q)
    const u=z+s*.512
    draw(turned('vat'),'ceramic',x,.04,u,1,1,1,s>0?0x543e30:0x7f432b,q)
    draw('tube','ceramic',x,.59,u,.32,.008,.32,s>0?ivory:0xa63522,q)
    for(const side of [-1,1])rod(q,[x,.498,Z],[x+side*.357,.143,Z],.064,'oak',brown)
  }
  box('oak',x,2.106,z,.127,.163,2.348,brown,q)
  for(const side of [-1,1]){
    const X=x+side*.229
    for(const j of [-1,1]){
      const u=z+j*.781
      box('oak',x,1.98,u,.727,.054,.065,brown,q)
      rod(q,[X,1.981,u],[X,1.69,u],.011,'jute',0xa98854,true)
    }
    box('oak',X,1.664,z,.043,.055,1.852,brown,q)
    for(let i=0;i<14;i++){
      const len=.356+rad()*.132,Y=1.574-len*.5,Z=z+(i-6.5)*.127
      rod(q,[X,1.703,Z],[X,Y,Z],.005,'jute',0xa58e61,true)
      draw('conic','ceramic',X,Y,Z,.028,len,.028,i<7?0xb33a26:ivory,q)
      draw('round','ceramic',X,Y-len*.5,Z,.022,.032,.022,i<7?0x87291a:0xc8ad71,q)
    }
  }
}
function drying(k,x,z,colour){
  const {box,draw,rod,rad}=k
  const q=custom(k,'washFrame30',x,z,.822,2.244,2.368)
  for(const s of [-1,1]){
    const Z=z+s*.996
    for(const side of [-1,1])rod(q,[x+side*.364,.048,Z],[x-side*.052,2.267,Z],.039,'oak',0x997448,true)
    for(let i=0;i<4;i++)draw('tube','jute',x,1.923+i*.021,Z,.091,.018,.091,0xb99b6c,q)
    box('oak',x,.418,Z,.62,.054,.063,brown,q)
  }
  draw('tube','oak',x,1.996,z,.043,2.362,.043,0x996b42,q,H)
  // Two naturally folded panels over the bamboo pole. The dark repair
  // seam and contrasting selvedge follow each strip's local surface.
  for(const a of [-1,1]){
    const Z=z+a*.455,width=.736,shade=a>0?colour:0x89765f
    for(let i=0;i<9;i++){
      const u=Z+width*((i+.5)/9-.5),X=x+.026*sin(i*1.43),dy=.057*rad()
      const length=1.213+.061*sin(i*1.63)+dy
      box('linen',X,1.998-length*.5,u,.103,length,width/9+.017,shade,q,0,.148*cos(i*1.43))
      for(const j of [1,3])box('linen',X,1.998-length+.033*j,u,.116,.018,width/9+.018,0xc8bea2,q,0,.148*cos(i*1.43))
      draw('tube','linen',x,2.012,u,.068,width/9+.019,.068,shade,q,H)
    }
  }
}
function charts(k,x,z){
  const {box,rod,draw,rad}=k
  const q=custom(k,'leveeMap30',x,z,1.976,.863,1.149)
  for(const a of [-1,1]){
    for(const b of [-1,1])box('oak',x+a*.847,.399,z+b*.403,.091,.735,.095,dark,q)
    box('oak',x,.696,z+a*.414,1.867,.127,.078,dark,q)
    box('oak',x+a*.847,.331,z,.077,.057,.893,brown,q)
  }
  box('oak',x,.793,z,1.965,.08,1.127,brown,q)
  box('paper',x-.21,.837,z,1.253,.008,.813,0xd0b989,q)
  for(let j=0;j<11;j++){
    const u=x-.78+.097*j,a=z+.113*sin(j*.783),b=z+.113*sin((j+1)*.783)
    rod(q,[u,.845,a],[u+.099,.845,b],.028,'linen',0x37585b)
    for(const side of [-1,1]){
      box('oak',u,.847,z+.271*side,.002,.006,.171,0xa38b72,q)
      if(rad()<.38)draw('tube','zinc',u,.868,a+side*.085,.017,.055,.017,side===1?0x376451:0x912313,q)
    }
  }
  for(const a of [-1,1])draw('tube','oak',x-.21+a*.607,.859,z,.024,.872,.024,brown,q,H)
  loose(k,'shiftbook29',q,x+.677,.836,z+.244,.17,1.008)
  loose(k,'bowl29',q,x+.527,.837,z-.269,-.13,.813)
}
// Interaction anchors are kept in world space but follow the measured
// object bounds. A destroyed counter can be checked via q.broken.
function anchor(k,q,from,level,slot='south30'){
  const {site,p}=k
  const standing=new T.Vector3(q.X+from*(q.W*.5+.874),0,q.Z)
  const eye=new T.Vector3(q.X,level,q.Z)
  site[slot]={p,q,eye,standing}
}
export function fitOut30(k){
  const {p,U,V,eaves,rod}=k
  const tone=p.finish30==='board'?0xf3cd88:p.finish30==='brick'?0xe88e57:0xedcaa6
  const Y=eaves-.761
  // Broad halls span two portals. Their pendant clips to the nearest tie.
  lantern(k,U>4.3?U*.44:0,Y,.29,eaves-.266,.826,tone)
  if(p.trade==='levee'||p.trade==='kettle'||p.trade==='ferry')for(const s of [-1,1]){
    const x=s*(U-.387),z=V+.314
    lantern(k,x,Y,z,eaves-.257,.958,s>0?0xc07343:tone)
    const q=p.parts.find(o=>o.kind==='beam'&&o.axis===0&&o.side===1)
    rod(q,[x,eaves-.196,V-.016],[x,eaves-.236,z+.081],.059,'oak',dark)
  }
  for(const b of p.apertures)if(b.pane&&b.low>1.41)p.clerestories.push(b.pane)
  switch(p.trade){
    case 'hull':{
      bay(k,'mould28',-1.633,-.031,0,.819)
      anchor(k,bay(k,'oarbench30',1.941,2.582,-H,1),-1,.831)
      bay(k,'planes29',1.969,-2.853,-H,.966)
      bay(k,'marline27',-1.983,3.261,0,.98)
      bay(k,'traps28',-1.683,-3.587,.093,.886)
      bay(k,'tooljack29',1.897,-1.46,-H,.701)
      break
    }
    case 'dry':
      drying(k,-1.881,-2.04,0x565f6b)
      bay(k,'sewing28',1.847,-2.546,-H,.956)
      bay(k,'peg27',-1.947,2.124,H,1)
      bay(k,'rolls28',1.853,2.26,-H,.857)
      tally(k,-1.638,-3.492,'照牌領衣')
      bay(k,'portage27',-1.619,3.209,0,.736)
      break
    case 'sound':
      bay(k,'telegraph27',-1.432,-1.552,0,.926)
      bay(k,'reelcart28',1.666,1.487,H,.979)
      bay(k,'roster27',1.439,-1.646,0,.884)
      bay(k,'marline27',-1.422,1.57,0,1.033)
      break
    case 'ferry':
      tally(k,-2.63,-1.748,'憑牌候船')
      bay(k,'bench29',-2.843,1.485,PI,1)
      bay(k,'portage27',-1.2,1.472,PI,.733)
      bay(k,'tickets29',1.987,-1.463,0,.947)
      bay(k,'bench29',2.132,1.472,PI,.975,0xcead96)
      bay(k,'supply27',3.771,-.813,-H,1)
      bay(k,'casks27',3.632,1.248,H,.765)
      break
    case 'levee':
      charts(k,-2.169,-1.963)
      bay(k,'wireoffice29',2.414,-2.647,0,1)
      bay(k,'books27',-4.689,-2.448,H,1)
      bay(k,'supply27',4.809,-2.452,-H,1)
      bay(k,'exchange28',-4.359,2.057,H,1)
      bay(k,'lesson27',-2.265,1.519,PI,1.017)
      bay(k,'balance29',3.979,2.21,-H,.961)
      bay(k,'portage27',1.897,2.214,.108,.913)
      break
    case 'kettle':{
      anchor(k,bay(k,'teahouse30',-1.786,1.247,H,1),1,.91)
      bay(k,'kettle27',1.786,-1.531,-H,.938)
      bay(k,'teahearth27',-1.939,-1.474,H,1)
      bay(k,'bench29',1.902,.992,-H,1.037)
      break
    }
    case 'chemist':
      bay(k,'herbs27',-1.978,-1.554,H,1.066)
      bay(k,'balance27',-1.788,.542,H,1.014)
      bay(k,'wardlinen27',1.83,.977,-H,1.089)
      bay(k,'supply27',2.152,-1.467,-H,1.114)
      bay(k,'cases29',1.797,2.042,0,.859)
      bay(k,'reelcart28',-1.973,1.915,.076,.801)
      break
    case 'lines':
      bay(k,'exchange28',-2.197,-1.228,H,.994)
      bay(k,'wireoffice29',2.101,-1.199,-H,.933)
      bay(k,'reelcart28',1.849,1.533,H,1.021)
      bay(k,'bench29',-2.155,1.173,H,.975)
      bay(k,'supply27',2.443,.514,-H,.846)
      break
    case 'wick':
      waxTable(k,-1.997,.012)
      bay(k,'fuel28',-2.141,-2.494,H,.973)
      bay(k,'pickles28',-2.141,2.422,H,.89)
      bay(k,'lathe27',1.988,-2.172,-H,1)
      bay(k,'casks27',1.91,1.621,-H,.969)
      bay(k,'ration29',2.152,2.999,.073,1)
      break
    case 'dye':
      drying(k,1.76,.014,indigo)
      anchor(k,bay(k,'dyevat30',-1.747,-2.166,H,1),1,.761,'dye30')
      bay(k,'braid27',1.911,-2.615,-H,1.04)
      bay(k,'rolls28',1.821,2.498,-H,1.04)
      bay(k,'creel28',-1.959,2.619,H,.987)
      break
  }
}
