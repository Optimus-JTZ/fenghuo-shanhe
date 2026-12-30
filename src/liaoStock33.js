import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
const {min,max,sin,cos,PI}=Math,H=PI*.5
const timber=0x7b542e,bronze=0xbd8f4e,iron=0x5b574f
// A treadle last and the kerosene-lit drying shelf give the two repair
// rooms different work surfaces. Each can be torn away from the wall.
function lasts33(k,x,z){
  const {p,box,draw,rod,element,rad}=k
  const q=element('furniture',x,1.124,z,1.771,2.168,.498,'oak',timber,{strength:.653,invisible:true})
  q.model='lastShelf33';p.furniture.push(q)
  for(const s of [-1,1]){
    box('oak',x+s*.842,q.y,z,.071,q.H,.461,0x65462d,q)
    box('zinc',x+s*.843,.271,z,.076,.119,.478,iron,q)
    rod(q,[x+.811*s,.14,z-.201],[x-.811*s,1.946,z-.201],.059,'oak',0x5e422e)
  }
  for(let j=0;j<5;j++){
    const y=.087+.433*j
    box('oak',x,y,z,1.631,.077,.432,timber,q)
    for(let i=-3;i<=3;i++){
      if(rad()<.216)continue
      const X=x+.205*i,r=.694+rad()*.304
      const color=j%3?0xb8804b:0x88623f
      draw('round','oak',X,y+.103,z+.028,.093*r,.066*r,.187*r,color,q,-.079)
      draw('conic','oak',X,y+.179,z-.038,.077*r,.143*r,.113*r,color,q,.208)
      draw('tube','zinc',X,y+.263*r+.029,z-.046,.023,.048,.023,bronze,q)
      box('paper',X,y-.004,z+.222,.112,.048,.003,0xd8b47b,q)
    }
  }
  return q
}
function splice33(k,x,z){
  const {p,box,draw,rod,element,rad}=k
  const q=element('furniture',x,.672,z,1.784,1.265,.886,'oak',timber,{strength:.992,invisible:true})
  q.model='cutSleeper33';p.furniture.push(q)
  for(let i=0;i<4;i++){
    const y=.143+i*.216
    for(let j=-1;j<=1;j++)box('oak',x,y,z+j*.282,1.701,.21,.268,i%3?0x724523:0x8a6144,q,0,.017*sin(i+j))
  }
  for(const a of [-1,1]){
    const x0=x+.384*a
    box('oak',x0,.999,z,.533,.178,.269,0x704229,q,.01,.039*a,.032*a)
    for(let i=0;i<17;i++){
      const len=.087+rad()*.176
      box('oak',x0-.204*a,1.029+.069*sin(i*7),z+.02*(i%11-5),len,.023,.021,0xa2805d,q,.018,.064*i-.774,.11*sin(i))
    }
    box('steel',x0,1.13,z,.187,.087,.203,0x695744,q)
    for(const u of [-1,1])draw('tube','zinc',x0+.051*u,1.198,z,.024,.127,.021,iron,q)
  }
  for(let i=0;i<6;i++)draw('rim','wire',x-.281+.018*i,.987,z,.155,.17,.131,0x6e5333,q,0,H)
  return q
}
export function inventory33(k){
  const {p,site,U,V,t,draw,box,rod,attach,furniture}=k,u=U-t,v=V-t
  function place(key,x,z,a=0,r=1,color=0xffffff,m='oak'){
    const o=prop19(key)
    const {q}=furniture(key,x-r*(o.u*cos(a)+o.v*sin(a)),z-r*(o.v*cos(a)-o.u*sin(a)),a,r,color,m,m==='steel'?1.233:.829)
    draw('plane','smudge',x,.046,z,q.W+.278,q.D+.348,1,0x392a1f,q,-H)
    return q
  }
  const station=(q,a=0,h,x,z)=>{
    const s=sin(a),c=cos(a)
    const standing=new T.Vector3(x==null?q.X+s*(.5*q.W+.846):p.x+x,0,z==null?q.Z+c*(.5*q.D+.846):p.z+z)
    const eye=new T.Vector3(q.X+s*.209*q.W,h??min(1.289,q.box.max.y-.067),q.Z+c*.209*q.D)
    ;(site.liao33??={})[p.trade]={q,p,standing,eye}
    return q
  }
  const loose=(q,key)=>{
    // The overhanging sock and bag were exported about the table origin.
    // Separating their visibility keeps the desk and its save ID stable.
    const model=prop19(key)
    const r=site.fabric.add(model.g,model.mat,q.records[0].matrix,0xffffff,q)
    const slot=site.liao33[p.trade]
    slot.loose33=[r]
    model.g.boundingBox.getCenter(slot.eye).applyMatrix4(r.matrix)
  }
  function board(x,z,a,lines,r=.923){
    const q=place('roster27',x,z,a,r)
    const v=r*(.0395-prop19('roster27').v)
    draw('plane',chalk({site},lines),x+v*sin(a),.038+1.26*r,z+v*cos(a),1.232*r,.871*r,1,0xffffff,q,0,a)
    return q
  }
  const boxroom=(x,z,a=.031,r=.837)=>place('cases29',x,z,a,r)
  const shelf=(s,z,r=.941)=>place('supply27',(u-.369)*s,z,-s*H,r)
  const pile=(x,z)=>place('railbox28',x,z,.031,.865,0xc3997b)
  const cot=(x,z,a=0,r=.963)=>place('cot27',x,z,a,r)
  const cord=(x,z)=>place('marline27',x,z,.09)
  switch(p.trade){
    case 'westbag33':{
      const q=station(place('westbag33',-1.341,-v+.571),0,1.014,-.251,.211)
      loose(q,'pocket33')
      place('peg27',1.486,-v+.387)
      place('books27',1.584,v-.501,PI,.857)
      boxroom(-1.693,v-.537,PI,.761)
      break
    }
    case 'bridgeMedic33':
      station(place('schoolAid31',1.367,-v+.593,0,.913),0,1.182,.061,.192)
      place('wardlinen27',-1.552,-v+.454)
      cot(-1.329,v-.471,.011,.741)
      place('hamper27',1.631,v-.542)
      break
    case 'issue33':
      station(place('wireoffice29',1.336,v-.603,PI,.85),PI,1.157,.171,-.017)
      place('books27',-1.621,-v+.524)
      place('telegraph27',1.536,-v+.56,.019,.99)
      board(-1.689,v-.451,PI,['機廠收發','鐘響停工','西門先開','工人走南橋','收條交張師傅'],.872)
      break
    case 'loomFix33':
      station(place('fitter28',-1.393,v-.577,PI,.901),PI,1.094,-.257,-.027)
      place('peg27',1.58,v-.417,PI)
      place('tooljack29',1.641,-v+.569)
      place('fuel28',-1.331,-v+.484,.025,.862)
      break
    case 'press33':
      station(place('printing29',-1.287,v-.608,PI,.836),PI,1.234,.071,-.043)
      place('books27',1.493,v-.524,PI)
      place('books27',-1.528,-v+.475)
      place('supply27',1.532,-v+.393)
      break
    case 'bridgePhone33':
      station(place('exchange28',-1.683,v-.628,PI),PI,1.231)
      place('splice31',1.698,-v+.49)
      place('telegraph27',1.833,v-.518,PI)
      board(-1.622,-v+.466,0,['橋南值班','西頭　第一路','東頭　第二路','取信查封口','先問街名'])
      break
    case 'heel33':
      station(place('planes29',-1.899,-v+.661),0,1.134)
      lasts33(k,1.969,-v+.478)
      place('bench29',-1.941,v-.474,PI)
      shelf(-1,.028)
      place('wheelsmith29',1.791,v-.736,PI)
      attach(null,'shavings29',-1.414,.038,-1.718,.681)
      break
    case 'linen33':
      station(place('sewing28',1.989,-v+.538),0,1.142)
      place('creel28',-1.672,-v+.5)
      place('rolls28',1.908,v-.698,PI-.04)
      place('braid27',-1.893,v-.536,PI)
      place('wardlinen27',2.864,.024,-H)
      place('reelcart28',-2.335,-1.455)
      break
    case 'shoeform33':
      station(place('shoeform33',1.896,-v+.636),0,.931)
      lasts33(k,-2.047,-v+.451)
      place('bench29',2.048,v-.49,PI)
      place('peg27',-2.337,v-.443,PI)
      place('stove28',-2.467,.654,H,.932,0xd3bc9e,'brick')
      place('braid27',-2.769,-1.631,H)
      place('hamper27',1.786,2.496,.022)
      cord(2.979,-2.353)
      break
    case 'sockset33':{
      const q=station(place('sockset33',-1.831,v-.542,PI),PI,.907)
      loose(q,'lostsock33')
      place('kang31',1.758,v-.995,PI)
      place('exchange28',1.858,-v+.556)
      place('buckets31',-1.95,-v+.546)
      board(3.161,-1.471,-H,['村東電話','接線先報姓名','話機放窗根','夜裏添一次火','紙條夾進皮套'],.881)
      boxroom(2.673,.592)
      place('bench29',-2.717,-2.169,H)
      break
    }
    case 'triage33':
      station(place('schoolAid31',-1.885,-v+.621),0,1.013)
      cot(1.943,-v+.554)
      cot(-1.903,v-.596,PI)
      cot(1.869,v-.608,PI)
      place('wardlinen27',-3.087,-1.557,H)
      place('woundcase27',-2.972,1.229,H)
      boxroom(2.556,-1.736)
      break
    case 'bread33':
      station(place('flatbread29',1.898,-v+.57),0,1.04)
      place('kang31',-1.944,-v+.879)
      place('kettle27',2.026,v-.734,PI)
      place('fuel28',-1.865,v-.592,PI)
      place('gruel27',2.484,-1.109,-H)
      place('pickles28',3.026,2.041,-H,.886)
      place('hamper27',1.584,2.133)
      break
    case 'ballast33':
      station(place('fitter28',-1.918,-v+.569),0,1.028)
      place('sleeper27',1.761,-v+.752,.042,.877)
      place('tooljack29',1.914,v-.644,PI)
      place('piston27',-1.698,v-.867,PI,.87,0xd8b99a,'steel')
      shelf(-1,.129)
      break
    case 'marker33':
      station(place('lever29',1.731,-v+.936,.018,.947,0xe7dac7,'steel'),0,1.175)
      place('telegraph27',-2.2,-v+.501)
      place('wireoffice29',-1.776,v-.546,PI)
      board(2.28,v-.451,PI,['信號班','鐵路兩邊','聽見哨音回燈','白布條留好','先過擔架'])
      shelf(1,.741)
      break
    case 'dispatch33':
      station(place('ticketdesk31',1.837,-v+.62),0,1.062)
      place('exchange28',-1.844,-v+.648)
      place('bench29',1.786,v-.446,PI)
      place('books27',-2.276,v-.443,PI)
      shelf(-1,-1.81)
      pile(-2.579,.414)
      place('peg27',2.981,2.46,-H)
      break
    case 'sleeper33':
      station(splice33(k,-1.752,-v+.637),0,1.027)
      place('sleeper27',1.977,-v+.849,.016,.96)
      place('planes29',-2.011,v-.546,PI)
      place('fitter28',2.171,v-.529,PI)
      place('stockwheels29',2.86,-1.768,.219)
      pile(2.737,1.253)
      cord(-1.823,1.792)
      break
    case 'drivers33':
      station(place('kang31',-1.883,-v+.937),0,.906)
      place('stove28',1.921,-v+.894)
      place('teahearth27',2.058,v-.589,PI)
      boxroom(-2.097,v-.707)
      place('peg27',-u+.456,-.104,H)
      place('fuel28',2.831,1.575,-H,.882)
      break
    case 'aid33':
      station(place('woundcase27',1.881,-v+.639),0,1.167)
      cot(-1.902,-v+.595)
      place('buckets31',-2.112,v-.542,PI)
      place('quiltload29',1.867,v-.798,PI)
      place('wardlinen27',u-.437,-.241,-H)
      boxroom(2.713,1.313)
      break
    case 'saltbin33':
      station(place('saltbin33',1.796,-v+.85),0,1.075)
      place('balance29',-1.993,-v+.833)
      place('quaygrain30',1.881,v-.772,PI)
      place('supply27',-1.639,v-.436,PI)
      place('casks27',-2.701,.277,H,.962)
      attach(null,'shavings29',1.678,.047,-1.199,.797,.915,0xecebdd)
      break
    case 'shorePhone33':
      station(place('exchange28',1.934,-v+.593),0,1.235)
      place('reedcoat30',-1.877,-v+.604)
      place('wireoffice29',-1.761,v-.679,PI)
      board(2.04,v-.502,PI,['海邊值班','鹽棧接燈房','西面收網','話機擱窗臺','三短等回話'])
      place('marline27',2.737,.754)
      break
    case 'net33':
      station(place('mendstool30',1.662,-v+.721,.053),0,.439)
      place('seinerack30',-u+.693,-.553,H,.949)
      place('reelcart28',-1.918,-v+.926)
      place('traps28',1.973,v-.959,PI)
      place('braid27',-1.889,v-.552,PI)
      place('eelcreel30',2.656,-1.245)
      cord(-1.594,1.911);cord(-2.687,1.844)
      break
    case 'boatmen33':
      station(place('kang31',1.786,v-.921,PI),PI,.926)
      place('teahearth27',-1.821,v-.523,PI)
      place('reedcoat30',1.988,-v+.661)
      place('casks27',-1.906,-v+.774)
      place('buckets31',u-.592,-.1,-H)
      place('peg27',-2.806,-1.751,H)
      break
    case 'rush33':
      station(place('braid27',-1.914,-v+.537),0,1.156)
      place('sewing28',1.752,-v+.568)
      place('creel28',2.074,v-.471,PI)
      place('rolls28',-1.792,v-.731,PI)
      place('reelcart28',-1.197,-1.414)
      place('rushbin29',-2.447,.417)
      break
    case 'coastCare33':
      station(place('quayledger30',1.988,-v+.561),0,1.185)
      cot(-1.872,-v+.563)
      cot(-1.73,v-.603,PI)
      place('cases29',1.945,v-.827,PI)
      place('wardlinen27',2.982,-.216,-H)
      place('buckets31',-2.979,-1.881,H,.864)
      break
    default:throw Error('Missing Tashan interior '+p.trade)
  }
}
