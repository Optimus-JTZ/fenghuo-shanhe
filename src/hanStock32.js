import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
const {sin,cos,PI,abs,min,max}=Math,H=PI/2
const copper=0xc2934e,steel=0x5b5244,oak=0x805633
// A half-wound spool is a practical marker for the route between the
// factory and the two field exchanges. A loose end runs back to the jaws.
function rewind(k,x,z,reverse=false){
  const {p,element,box,draw,rod}=k
  const q=element('furniture',x,.716,z,1.691,1.352,.879,'oak',oak,{invisible:true,strength:.931})
  q.model='benchReel32';p.furniture.push(q)
  const s=reverse?-1:1
  for(const a of [-1,1]){
    box('oak',x,.251,z+a*.314,1.583,.077,.062,oak,q)
    for(const d of [-1,1]){
      box('oak',x+a*.714,.461,z+d*.321,.088,.821,.087,0x634025,q)
      box('zinc',x+a*.714,.142,z+d*.321,.096,.071,.104,steel,q)
    }
    box('oak',x+a*.259,.958,z,.091,.358,.181,0x715032,q)
    for(let j=-1;j<=1;j++){
      const y=.921+j*.049
      draw('tube','zinc',x+a*.259,y,z+.103,.013,.033,.013,copper,q,H)
    }
  }
  for(let j=-2;j<=2;j++)box('oak',x,.762,z+.167*j,1.691,.089,.159,j%2?0x765236:0x8b6643,q)
  draw('tube','steel',x,1.123,z,.034,.946,.035,steel,q,0,0,H)
  for(const a of [-1,1]){
    draw('tube','oak',x+a*.171,1.123,z,.26,.047,.26,oak,q,0,0,H)
    draw('rim','zinc',x+a*.171,1.123,z,.251,.252,.257,steel,q,0,H)
    for(let i=0;i<5;i++){
      const f=i*PI*.4
      draw('tube','steel',x+a*.199,1.123+.209*sin(f),z+.209*cos(f),.013,.027,.013,copper,q,0,0,H)
    }
  }
  for(let j=-6;j<=6;j++)draw('rim','wire',x+j*.023,1.123,z,.205,.201,.203,j%3?0x3e3022:0x7c522c,q,0,H)
  const X=x-.524*s
  rod(q,[x,1.055,z+.193*s],[X,.941,z+.304*s],.009,'wire',copper,true)
  for(const a of [-1,1]){
    box('steel',X,.885,z+(.287+a*.044)*s,.244,.128,.053,steel,q)
    draw('tube','zinc',X,.892,z+.267*s,.031,.286,.034,copper,q,H)
  }
  box('steel',x+s*.451,1.071,z,.066,.127,.052,steel,q)
  draw('tube','oak',x+s*.561,1.01,z,.029,.234,.029,oak,q,0,0,H)
  return q
}
function drips(k,q,count=2){
  const {draw,rod,box}=k
  const x=q.X-k.p.x-.362,z=q.Z-k.p.z-.107
  const width=.244*(count+1),axis=x+.126+.1195*(count-1)
  box('oak',axis,2.843,z,width,.091,.089,oak,q)
  for(const a of [-1,1])rod(q,[axis+a*width*.434,2.843,z],[axis+a*width*.434,2.996,-k.V+k.t-.024],.034,'zinc',steel)
  for(let j=0;j<count;j++){
    const X=x+.239*j
    rod(q,[X,1.073,z],[X+.126,2.721,z],.008,'wire',steel,true)
    draw('tube','ceramic',X+.126,2.753,z,.044,.107,.042,0xc8c0b2,q)
    for(let n=0;n<2;n++)draw('rim','ceramic',X+.126,2.734+.034*n,z,.056,.056,.056,0xc8b58e,q,H)
  }
}
export function hanStock32(k){
  const {site,p,U,V,t,draw,box,rod,attach,furniture,rad}=k
  const u=U-t,v=V-t
  function put(key,x,z,a=0,r=1,tint=0xffffff,mat='oak'){
    const o=prop19(key),c=cos(a),s=sin(a)
    const {q}=furniture(key,x-(c*o.u+s*o.v)*r,z-(c*o.v-s*o.u)*r,a,r,tint,mat,mat==='steel'?1.124:.913)
    draw('plane','smudge',x,.044,z,q.W+.431,q.D+.416,1,0x563e2b,q,-H)
    return q
  }
  function live(q,angle=0,y=null,x=null,z=null){
    const s=sin(angle),c=cos(angle)
    const standing=new T.Vector3(x===null?q.X+s*(q.W*.5+.896):p.x+x,0,z===null?q.Z+c*(q.D*.5+.896):p.z+z)
    const eye=new T.Vector3(q.X+s*q.W*.276,y??min(1.271,q.box.max.y-.09),q.Z+c*q.D*.277)
    ;(site.han32??={})[p.trade]={p,q,standing,eye}
    return q
  }
  const rack=(key,s,z,r=.92,margin=.641)=>put(key,s*(u-margin),z,-s*H,r)
  const board=(x,z,a,notes,r=.943)=>{
    const q=put('roster27',x,z,a,r),v=(.0395-prop19('roster27').v)*r
    draw('plane',chalk({site},notes),x+sin(a)*v,.038+1.26*r,z+cos(a)*v,1.232*r,.871*r,1,0xffffff,q,0,a)
    return q
  }
  const crate=(x,z,a=0,r=.817)=>put('railbox28',x,z,a,r,0xe9d2b7)
  const list=q=>attach(q,'shiftbook29',q.x,q.box.max.y+.003,q.z,.061)
  switch(p.trade){
    case 'freight32':
      live(rack('freight32',-1,1.686,1,.573),H,1.039)
      rack('balance29',1,1.691,.857,.728)
      board(1.652,-1.723,-H,['西運清單','一至八號　過磅','九號留空','量具與圖紙','到齊方可封箱'],.848)
      rack('supply27',-1,-1.711,.988,.369)
      put('hamper27',-1.691,-.358,.033,.873)
      break
    case 'trainFood32':
      live(rack('flatbread29',1,-1.649,.926,.59),-H,1.074)
      rack('kettle27',-1,-1.636,.919,.566)
      rack('bench29',-1,1.647,.905,.476)
      rack('teayoke30',1,1.679,.944,.451)
      put('hamper27',1.451,.071)
      break
    case 'porter32':
      live(put('tricycle32',2.756,-1.561,.252),0,.941,1.398,-.422)
      put('stockwheels29',-1.738,-2.334)
      put('fitter28',1.851,v-.594,PI)
      put('planes29',-2.361,v-.694,PI)
      rack('rakes28',-1,-1.791,.925,.47)
      put('marline27',3.356,1.747,.21)
      put('hamper27',1.114,-2.792)
      break
    case 'waiting32':
      live(put('schoolAid31',1.967,v-.593,PI),PI,1.073)
      put('bench29',-1.827,-v+.479)
      put('bench29',1.878,-v+.466)
      put('cases29',-1.487,v-.67,.023,.906)
      rack('wardlinen27',1,-1.684,.98,.421)
      rack('supply27',-1,1.099,.946,.394)
      board(-3.517,v-.553,PI,['候車分發','熱水在東棚','餅子一人兩張','自帶飯盒','先讓孩子領'],.821)
      put('quiltload29',1.882,-1.531,.123,.887)
      break
    case 'shunt32':
      drips(k,live(put('exchange28',-2.696,-v+.639),0,1.202),3)
      put('lever29',2.291,-v+.897,.032,.961,0xdeceae,'steel')
      put('wireoffice29',-2.416,v-.631,PI,.941)
      put('coalstove29',3.278,v-.716,PI)
      rack('books27',-1,1.447,.969,.452)
      board(1.437,v-.457,PI,['調車房','修配車暫留','一號線待發','裝卸班聽鈴','警報一響停車'])
      put('telegraph27',3.993,-1.537,-H)
      break
    case 'forge32':
      live(put('lathe27',1.677,-v+.688,0,.946,0xd9c7ad,'steel'),0,1.158)
      put('fitter28',-1.833,-v+.642)
      put('drillpress28',2.228,v-.879,PI,.976,0xceb998,'steel')
      put('planes29',-1.691,v-.678,PI)
      rack('coalstove29',-1,.047,.877,.604)
      attach(null,'shavings29',1.792,.048,-1.639,.119)
      break
    case 'tally32':{
      const q=live(put('hanTally32',1.784,v-.611,PI),PI,1.057)
      put('quayledger30',-1.796,v-.59,PI)
      put('books27',1.997,-v+.487,.025)
      board(-1.971,-v+.442,0,['上水船次','紅布認船','頭班　八箱','二班　候信','末班再核姓名'])
      // Mark already received cargo on eight thin wooden checks.
      for(let j=0;j<8;j++){
        const x=q.x-.832+.216*j
        rod(q,[x,1.935,q.z+.471],[x,2.173,q.z+.646],.006,'wire',steel,true)
        box('oak',x,1.821,q.z+.471,.133,.229,.021,0xb69863,q,0,0,.061*sin(j))
        for(let a=0;a<j%4+1;a++)box('oak',x-.041+a*.027,1.836,q.z+.457,.008,.065,.008,0x61442b,q)
        box('linen',x,1.753,q.z+.452,.134,.047,.013,j<4?0x8a2c1e:0x74382e,q)
      }
      box('oak',q.x,2.189,q.z+.587,1.876,.059,.071,oak,q)
      for(const a of [-1,1])rod(q,[q.x+.843*a,2.189,q.z+.601],[q.x+.843*a,2.316,v+.073],.043,'oak',oak)
      break
    }
    case 'yardphone32':
      live(put('wireoffice29',-1.899,v-.617,PI),PI,1.287)
      put('exchange28',1.993,v-.607,PI,.96)
      rewind(k,-1.677,-v+.631)
      put('marline27',1.343,-1.084,.144)
      put('peg27',2.201,-v+.396)
      break
    case 'ropeway32':
      live(put('quaybitts30',1.676,-v+.787),0,.932)
      put('braid27',-2.253,-v+.56,.011)
      put('caulking30',1.863,v-.554,PI)
      put('mendstool30',-1.874,v-.673,.218)
      put('marline27',-2.97,.092)
      put('marline27',-1.497,.118,-.242)
      break
    case 'boatcare32':
      live(put('rescue32',-1.778,v-.708,PI),PI,1.028)
      put('woundcase27',1.803,v-.548,PI)
      put('cot27',-1.858,-v+.58,.031,.932)
      put('wardlinen27',1.947,-v+.391)
      put('hamper27',2.875,-v+.971)
      break
    case 'pliers32':
      live(put('pliers32',-1.885,v-.538,PI),PI,.992)
      rewind(k,1.992,v-.68,true)
      rack('peg27',-1,-1.573,.909,.374)
      put('cases29',1.618,-v+.693)
      board(-1.846,-v+.496,0,['巡線班','黃梅回話已收','廣濟線再試','小丁的鉗子','鐵生代收'])
      put('reelcart28',3.203,-1.667)
      put('marline27',-3.366,2.616,.11,.921)
      break
    case 'roadcare32':
      live(put('exchange28',1.897,v-.577,PI),PI,1.165)
      put('cot27',-1.982,v-.527,PI)
      put('cot27',-1.981,-v+.561)
      put('rescue32',1.895,-v+.729)
      rack('wardlinen27',1,-1.323,.957,.394)
      rack('peg27',-1,1.569,.902,.415)
      put('hamper27',-1.77,1.526)
      break
    case 'porridge32':
      live(put('ginger31',2.091,-v+.678),0,1.067)
      put('buckets31',-1.793,-v+.616)
      put('teahouse30',2.01,v-.622,PI)
      put('bench29',-1.898,v-.486,PI)
      put('fuel28',-3.016,0,H,.978)
      break
    case 'cots32':
      live(put('woundcase27',1.927,v-.56,PI),PI,1.056)
      put('cot27',-1.766,v-.626,PI,.921)
      put('cot27',-1.789,-v+.554,0,.943)
      put('quiltload29',2.025,-v+.668)
      put('supply27',3.046,-.113,-H,.967)
      break
    case 'west32':
      live(put('splice31',-1.987,-v+.594),0,1.087)
      rewind(k,1.911,-v+.681)
      put('peg27',-1.896,v-.446,PI)
      put('books27',1.964,v-.48,PI)
      rack('bench29',-1,.367,.961,.46)
      put('reelcart28',1.939,1.469,PI)
      break
    case 'wheel32':
      live(put('wheelsmith29',1.857,-v+.751),0,1.095)
      put('stockwheels29',-2.403,-v+.743)
      put('rakes28',-1.934,v-.543,PI)
      put('planes29',2.142,v-.634,PI)
      rack('fuel28',1,-.328,.908,.488)
      put('hamper27',-1.203,-2.729)
      attach(null,'shavings29',1.823,.04,-1.889,.074)
      break
    case 'hay32':
      live(rack('packstall31',-1,-1.734,.722,.701),H,1.122)
      rack('bales28',1,-1.812,.812,.869)
      rack('rakes28',-1,1.775,.857,.489)
      rack('millet31',1,1.699,.937,.72)
      break
    case 'roadtea32':
      live(rack('flatbread29',-1,-1.931,.964,.598),H,1.019)
      rack('kettle27',1,-1.985,.952,.619)
      rack('teayoke30',1,1.924,.973,.451)
      rack('bench29',-1,1.929,.91,.397)
      put('hamper27',1.533,.042)
      break
    case 'embank32':
      drips(k,live(put('exchange28',-1.861,-v+.688),0,1.218))
      put('telegraph27',1.792,-v+.514)
      board(1.589,v-.493,PI,['堤後值哨','一線　山上','二線　堤下','三線　包紮所','換崗先試話'])
      put('bench29',-1.738,v-.523,PI)
      rack('peg27',1,.287)
      rack('supply27',-1,.336)
      break
    case 'rescue32':
      live(put('rescue32',1.877,v-.716,PI),PI,1.082)
      put('cot27',-1.871,v-.559,PI)
      put('cot27',-1.926,-v+.68)
      put('woundcase27',1.816,-v+.614)
      rack('wardlinen27',1,.178,.954,.401)
      rack('supply27',-1,-.493)
      break
    case 'baskets32':
      live(put('brickwork31',-1.7,-v+.693),0,.913)
      put('rakes28',2.06,-v+.572)
      put('quaygrain30',-2.101,v-.742,PI)
      put('ricepannier29',1.991,v-.83,PI)
      rack('casks27',-1,.231,.948,.786)
      break
    case 'lineStore32':
      live(rewind(k,-1.785,v-.678,true),PI,1.199)
      put('pliers32',1.794,v-.547,PI)
      put('supply27',-2.211,-v+.437)
      put('cases29',1.906,-v+.656)
      put('marline27',-2.606,-.422)
      list(crate(2.468,-.106))
      break
    case 'lines32':
      live(rack('splice31',1,1.606,.904,.564),-H,1.053)
      rack('peg27',1,-1.733,.959,.387)
      rack('bench29',-1,-1.664,.879,.454)
      rack('supply27',-1,1.551,.957,.438)
      break
    default:throw Error('Missing Wuhan interior '+p.trade)
  }
}
