import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
const {sin,cos,PI,abs,min,max}=Math,H=PI/2
const cedar=0x805833,wire=0x554537,hemp=0xba915e
// Hanging tackle, washboards and paper traces belong to their supporting
// furniture, not a global overlay. A room can lose the exact work surface
// hosting a handoff; the caller can then select another usable threshold.
function tackle31(k,q,a,sort){
  const {box,rod,draw}=k,c=cos(a),s=sin(a)
  const at=(u,h,v=0)=>[q.x+u*c+v*s,h,q.z+v*c-u*s]
  if(sort==='cord'){
    for(let i=0;i<3;i++){
      const X=(i-1)*.342
      const cable=0x624936
      for(let j=0;j<5;j++)draw('rim','oak',...at(X,1.27,.135+.019*j),.118,.218,.176,cable,q,0,a,.083*(i-1))
      rod(q,at(X-.06,1.169,.166),at(X-.091,.537,.219),.012,'oak',hemp,true)
    }
  }else if(sort==='cloth'){
    for(let i=0;i<3;i++){
      const U=(i-1)*.319,len=1.281+.18*sin(i*9.38)
      for(let j=-4;j<=4;j++){
        const h=len-.029*sin(i*4+j)
        box('linen',...at(U+.033*j,1.646-.5*h,.183+.021*sin(j*1.422+i)),.046,h,.051,
          [0xc5bea4,0x40557a,0x8b7259][i],q,.004,a,.011*j)
      }
    }
  }else{
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.233
      rod(q,at(u,.106,.126),at(u+.18,1.925,.067),.029,'oak',cedar,true)
      box('oak',...at(u+.04,.376,.129),.144,.537,.069,i%2?0xa07843:0x966a37,q,-.026,a,-.096)
      for(let j=0;j<5;j++)draw('tube','oak',...at(u+.127,1.371+j*.027,.086),.036,.019,.037,hemp,q,0,a,-.092)
    }
  }
}
export function luoStock31(k){
  const {site,p,U,V,t,box,rod,draw,attach,furniture,rad,ruin}=k
  const u=U-t,v=V-t
  function put(key,x,z,a=0,r=1,hue=0xffffff,mat='oak'){
    const o=prop19(key)
    const tr=furniture(key,x-r*(o.u*cos(a)+o.v*sin(a)),z-r*(o.v*cos(a)-o.u*sin(a)),a,r,hue,mat,mat==='steel'?1.137:.767)
    const q=tr.q
    // Small dark contact patches transform with the carried furniture.
    draw('plane','smudge',q.x,.043,q.z,q.W+.379,q.D+.436,1,0x513a23,q,-H)
    return q
  }
  function notice(x,z,a,copy,r=.907){
    const q=put('roster27',x,z,a,r)
    const e=(.0395-prop19('roster27').v)*r
    draw('plane',chalk({site},copy),x+e*sin(a),.038+1.26*r,z+e*cos(a),1.232*r,.871*r,1,0xffffff,q,0,a)
    return q
  }
  function active(q,a=0,h=null,x=null,z=null){
    const s=sin(a),c=cos(a)
    const eye=new T.Vector3(q.X+.321*q.W*s,h??min(1.244,q.box.max.y-.072),q.Z+.321*q.D*c)
    const standing=new T.Vector3(x===null?q.X+s*(q.W*.5+.854):x+p.x,0,z===null?q.Z+c*(q.D*.5+.854):z+p.z)
    ;(site.luo31??={})[p.trade]={q,p,standing,eye}
    return q
  }
  const side=(key,a,z,off=.549,r=.933)=>put(key,a*(u-off),z,-a*H,r)
  const peg=(a,z,sort)=>{const q=side('peg27',a,z,.432,1);tackle31(k,q,-a*H,sort);return q}
  const crate=(x,z,a=0,s=.861)=>put('railbox28',x,z,a,s)
  const book=q=>attach(q,'shiftbook29',q.x,q.box.max.y+.001,q.z,.167,.949)
  switch(p.trade){
    case 'map31':{
      active(put('oilmap31',-1.877,v-.707,PI),PI,1.007)
      put('exchange28',1.907,v-.661,PI,.961)
      notice(-2.251,-v+.468,0,['南宅留話','油布圖在案上','過橋向東走','小馬若回來','先給家裏報信'])
      peg(1,-1.747,'cloth')
      put('books27',1.628,-v+.573,.072)
      book(crate(-.977,-v+.687,.046,.711))
      break
    }
    case 'cart31':{
      active(put('wheelsmith29',1.863,-v+.763,.046))
      put('stockwheels29',-2.572,-v+.72)
      put('stockwheels29',-1.342,-v+.719,0,.867)
      put('planes29',-2.034,v-.619,PI)
      put('quiltload29',1.397,v-.779,PI,.872)
      put('marline27',2.678,1.706)
      put('hamper27',2.693,2.707)
      attach(null,'shavings29',1.79,.041,-1.619,.081)
      break
    }
    case 'rice31':{
      active(side('ricefan31',-1,-2.317,.755,1),H,1.093)
      side('rushbin29',1,-2.778,.872)
      side('rakes28',-1,2.553,.477)
      side('quaygrain30',1,2.431,.785)
      put('hamper27',1.474,-1.479)
      attach(null,'shavings29',-.819,.04,-2.329,-.047)
      break
    }
    case 'winnow31':{
      active(side('flatbread29',1,-2.378,.596),-H,1.025)
      side('kettle27',-1,-2.548,.559)
      side('bench29',1,2.433,.491)
      side('pickles28',-1,2.447,.597)
      put('fuel28',1.728,0,H,.787)
      break
    }
    case 'pump31':
      active(side('aquavalve27',1,-2.069,.914),-H,.941)
      side('stockwheels29',-1,-2.276,.702,.927)
      side('planes29',1,1.83,.612,.861)
      side('rakes28',-1,1.994,.476,.923)
      put('marline27',1.391,-.832)
      break
    case 'sort31':
      active(side('sewing28',-1,-1.986,.568),H,1.162)
      side('braid27',1,-2.431,.515)
      side('reelcart28',1,2.22,.629)
      peg(-1,2.171,'cord')
      put('hamper27',-1.286,.078)
      break
    case 'post31':
      active(side('woundcase27',1,2.134,.524),-H,1.17)
      side('cot27',-1,-1.982,.557,.913)
      side('wardlinen27',1,-2.318,.444)
      side('cases29',-1,2.265,.624)
      put('hamper27',1.459,-1.094)
      break
    case 'dye31':
      active(side('dyevat30',-1,1.954,.653),H,.961)
      side('rolls28',1,2.094,.676,.892)
      peg(1,-2.221,'cloth')
      side('creel28',-1,-2.021,.491)
      break
    case 'wire31':{
      active(put('splice31',1.797,v-.643,PI),PI,1.133)
      put('exchange28',-1.861,v-.629,PI)
      peg(-1,-1.793,'cord')
      put('marline27',-1.821,-1.477)
      notice(1.891,-v+.55,0,['東浜接線','頭路 西岸','二路 橋頭','三路 南宅','沾水先擦乾'])
      put('books27',-1.718,-v+.457,.01,.89)
      break
    }
    case 'lamp31':{
      const q=active(crate(-1.799,v-.719,PI,1),PI,1.084)
      attach(q,'oilbox29',q.x-.193,q.box.max.y+.003,q.z,-PI+.127)
      attach(q,'shiftbook29',q.x+.194,q.box.max.y+.003,q.z,PI-.079)
      put('telegraph27',1.874,v-.542,PI)
      put('cases29',-1.619,-v+.638)
      put('supply27',1.831,-v+.442)
      peg(1,-1.477,'cloth')
      break
    }
    case 'cork31':
      active(side('mendstool30',1,-2.914,.771),-H,.475)
      side('seinerack30',1,.776,.604,.932)
      side('eelcreel30',-1,2.837,.8)
      side('traps28',-1,-2.749,.849)
      put('marline27',1.643,3.217)
      break
    case 'rope31':
      active(side('braid27',-1,2.673,.568),H,1.216)
      peg(1,-2.869,'cord')
      side('creel28',-1,-2.763,.488)
      side('portage27',1,2.58,.862)
      for(let j=0;j<3;j++)put('marline27',-1.783,(j-1)*.953,j*.573,.871)
      break
    case 'ship31':
      active(side('teahouse30',1,2.861,.643),-H,1.018)
      side('bench29',-1,2.526,.515)
      side('reedcoat30',-1,-2.532,.688)
      side('caulking30',1,-2.747,.611)
      put('casks27',1.384,-.491,-H,.846)
      break
    case 'ward31':
      active(side('herbs30',1,2.991,.576),-H,1.109)
      side('cot27',1,-2.764,.548)
      side('woundcase27',-1,-2.757,.581)
      side('cases29',-1,3.261,.633)
      side('wardlinen27',-1,1.588,.438)
      put('teahearth27',-1.623,-.57,H)
      break
    case 'ricePier31':
      active(side('quaygrain30',1,2.789,.769),-H,1.028)
      side('paddy27',1,-2.794,.643)
      side('rushbin29',-1,-2.832,.793)
      side('balance29',-1,2.871,.838)
      put('hamper27',-1.232,-.293)
      break
    case 'oar31':
      active(side('oarbench30',-1,-2.614,.691),H,.877)
      side('shipwright30',1,2.683,.617)
      side('caulking30',-1,2.737,.591)
      peg(1,-2.664,'oar')
      put('marline27',1.454,.419)
      break
    case 'book31':{
      const desk=active(put('keybook31',-1.681,v-.658,PI),PI,.994)
      // The returned keys are separate from the ledger. Their export
      // shares the board's origin; centring the small second mesh by
      // bounds instead would put the ring inside the trestle.
      const model=prop19('returnedkeys31')
      const pose=desk.records[0].matrix.clone()
      // The lowest bevel on a key bit dips 1.34 mm below the exported
      // top plank. Set it down flush without sinking the tag into the wood.
      pose.elements[13]+=.00145
      const item=site.fabric.add(model.g,model.mat,pose,0xffffff,desk)
      site.luo31.book31.key31=[item]
      model.g.boundingBox.getCenter(site.luo31.book31.eye).applyMatrix4(pose)
      put('books27',1.969,v-.52,PI)
      put('cases29',-1.877,-v+.748,.076)
      notice(1.666,-v+.47,0,['仁和寄存','藥箱兩只','傷員簿一冊','鑰匙一串','離開時請帶走'])
      break
    }
    case 'rescue31':
      active(put('woundcase27',1.688,v-.496,PI,.876),PI,1.16)
      put('cot27',-1.621,-v+.564,.035,.819)
      put('wardlinen27',-1.838,v-.468,PI)
      put('quiltload29',1.826,-v+.681,.044,.805)
      break
    case 'seamOld31':
    case 'stitch31':
      active(put('sewing28',1.689,-v+.536))
      put('rolls28',-1.924,-v+.673,.033)
      put('braid27',-1.632,v-.47,PI)
      put('wardlinen27',1.868,v-.446,PI)
      break
    case 'printOld31':
    case 'print31':
      active(put('printing29',-1.872,-v+.612,.024),0,1.257,-1.301,.042)
      put('books27',-2.211,v-.51,PI)
      put('lesson27',1.826,-v+.492,.035)
      put('supply27',1.776,v-.46,PI)
      break
    case 'bindery31':
      active(put('lesson27',-1.946,v-.726,PI),PI,.792)
      put('books27',-1.499,-v+.577,.181)
      notice(1.792,v-.56,PI,['東市寄書','課本五捆','舊醫書兩箱','藥鋪代存一份','來人憑條領取'])
      put('supply27',1.719,-v+.41)
      break
    case 'surgery31':
      active(put('herbs30',1.663,v-.563,PI,.925),PI,1.123)
      put('wardlinen27',1.764,-v+.482)
      put('woundcase27',-1.696,-v+.52,.033,.956)
      put('teahearth27',-1.661,v-.506,PI)
      break
    case 'tally31':
      active(side('quayledger30',-1,2.632,.63),H,1.133)
      side('quaygrain30',1,2.671,.767)
      side('balance29',1,-2.807,.874)
      side('paddy27',-1,-2.814,.659)
      side('books27',1,-.031,.431)
      break
    case 'dispense31':
      active(side('herbs30',-1,-.874,.612,.898),H,1.081)
      side('woundcase27',1,.837,.543,.903)
      side('wardlinen27',-1,1.063,.48)
      side('books27',1,-1.185,.512,.823)
      break
    case 'bind31':
      active(put('lesson27',1.497,-v+.549,.072),0,.783)
      put('supply27',-1.581,-v+.411)
      put('books27',1.583,v-.571,PI)
      put('books27',-1.597,v-.479,PI)
      break
    case 'song31':
      active(put('balance27',-1.497,v-.486,PI),PI,1.135)
      put('supply27',1.532,v-.41,PI)
      put('hamper27',1.72,-v+.671)
      put('paddy27',-1.446,-v+.639,.017,.881)
      break
    default:throw Error('Unfitted Luodian interior '+p.trade)
  }
  if(ruin){
    const x=(U-.58)*p.entrance
    for(let i=0;i<27;i++){
      const z=(rad()-.5)*p.d*.711,s=.031+.083*rad()
      draw('chip','brick',x+(rad()-.5)*.629,.062,z,s*1.227,s*.411,s,0x89644a,null,.11,rad()*PI,.16)
    }
    // Loose book leaves and letters settle against the burnt sill.
    for(let j=0;j<8;j++){
      const z=(rad()-.5)*p.d*.686,X=x*.596+(rad()-.5)*.692
      const a=(.5-rad())*1.897
      box('paper',X,.047+j*.001,z,.194,.003,.281,j%2?0xc7b187:0xa69474,null,0,a)
      for(let l=-2;l<=2;l++)box('oak',X+l*.028*cos(a),.05+j*.001,z-l*.028*sin(a),.004,.002,.163,0x61523d,null,0,a)
    }
  }
}
