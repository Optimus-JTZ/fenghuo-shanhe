import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {chalk} from './indoor27.js'
const {cos,sin,PI,abs,min,max,ceil}=Math,H=PI*.5,V3=T.Vector3
const active={wheelshop29:'wheelBench29',weigh29:'scales29',westroom29:'transfer29',mill29:'millstone29',seam29:'blankets29',pots29:'pancake29',pump29:'axle29'}
export function loadHuai29(ctx){
 const {p,site,U,V,t,box,rod,draw,furniture,attach,element,rad,loft,shade}=ctx
 const u=U-t,v=V-t
 // Place by the mass centre in plan, even for one-sided braces, handles
 // and curved luggage frames whose origins are at the bearing.
 function set(key,x,z,a=0,scale=1,c=0xffffff,mat='oak'){
    const o=prop19(key)
    const item=furniture(key,x-scale*(o.u*cos(a)+o.v*sin(a)),z-scale*(o.v*cos(a)-o.u*sin(a)),a,scale,c,mat,mat==='steel'?1.147:.912)
    return item
 }
 function anchor(obj,h,x=null,z=null){
    const q=obj.q,s=sin(obj.angle),c=cos(obj.angle),a=active[p.trade]
    const X=q.X+s*(q.W*.5+.863),Z=q.Z+c*(q.D*.5+.864)
    if(a)site[a]={p,q,standing:new V3(x==null?X:p.x+x,0,z==null?Z:p.z+z),
       eye:new V3(q.X+s*q.W*.393,h,q.Z+c*q.D*.394)}
    return q
 }
 const lamp=(a)=>attach(a.q,'oilbox29',a.q.x,a.q.box.max.y+.003,a.q.z,-.146,.823)
 function board(x,z,a,lines,k=1){
    const {q}=set('roster27',x,z,a,k)
    const mat=chalk({site},lines)
    const record=draw('plane',mat,q.x+(.0395-prop19('roster27').v)*k*sin(a),.038+1.26*k,q.z+(.0395-prop19('roster27').v)*k*cos(a),1.232*k,.871*k,1,0xffffff,q,0,a)
    q.board29=record
    return q
 }
 const boxes=(x,z,a=0,s=1)=>set('railbox28',x,z,a,s)
 const fire=(x,z,a=0,s=1)=>{
   const unit=set('kettle27',x,z,a,s)
   const y0=unit.q.box.max.y+.092,top=p.h+.117
   const X=unit.x+(-.376*cos(a)+.079*sin(a))*s,Z=unit.z+(.079*cos(a)+.376*sin(a))*s
   const frame=element('iron',X,(y0+top)*.5,Z,.128,top-y0,.128,'zinc',0x594633,{frame:unit.q,invisible:true,strength:.718})
   draw('conic','zinc',X,y0+.083,Z,.263,.218,.263,0x64533d,frame)
   draw('rim','zinc',X,y0-.028,Z,.275,.29,.264,0x695c46,frame,H)
   for(const b of [-1,1]){
     rod(frame,[unit.x+.579*b*s*cos(a)-.309*s*sin(a),unit.q.box.max.y,unit.z-.309*s*cos(a)-.579*b*s*sin(a)],
       [X,y0+.275,Z],.018,'steel',0x8c7c69,true)
   }
   draw('tube','zinc',X,(y0+top)*.5,Z,.071,top-y0,.071,0x625546,frame)
   for(let i=0;i<5;i++)draw('tube','zinc',X,y0+(top-y0)*(.064+i*.227),Z,.083,.076,.083,0x775e49,frame)
   draw('conic','zinc',X,top+.07,Z,.148,.068,.148,0x564b3a,frame)
   return unit
 }
 switch(p.trade){
 case 'wheelshop29':{
    const lathe=set('wheelsmith29',-2.503,-v+.691)
    anchor(lathe,1.069)
    set('planes29',2.279,-v+.535,0,1)
    set('stockwheels29',-u+.666,1.998,H)
    set('rakes28',u-.521,2.018,-H)
    set('bench29',-2.062,v-.516,PI,.846)
    set('marline27',-3.543,v-.497,.123)
    set('stockwheels29',4.259,-v+.749,-.264,.931)
    boxes(2.345,1.869,.051,.986)
    lamp(boxes(3.604,1.882,0,.739))
    board(-4.275,-v+.597,.035,['修車簿','趙家莊　兩輛','柳林　換軸瓦','小川　取木楔','車把纏上紅布'],.928)
    break
 }
 case 'weigh29':{
    const b=set('balance29',2.162,-1.727,-.236)
    anchor(b,1.441,1.738,-.431)
    const d=.118
    site.scales29.sack=attach(b.q,'ration29',b.x+sin(b.angle)*d,.345,b.z+cos(b.angle)*d,b.angle,.927)
    set('balance27',4.474,-2.394,-H)
    set('rushbin29',-3.331,-1.967,.2)
    set('rushbin29',-1.692,-2.302,-.027,.91)
    set('hamper27',-4.554,-2.272)
    set('portage27',3.872,2.196,PI,.94)
    set('ricepannier29',2.036,2.069,.062,1)
    board(-4.842,2.316,H,['糧秣交接','應收　二十袋','前運　十六袋','灶房　四袋','空袋請交西棚'],.877)
    set('winnow27',-2.493,2.036,PI)
    break
 }
 case 'pots29':case 'cook29':{
    const depot=p.trade==='pots29'
    const s=depot?1:-1
    const desk=set('flatbread29',2.343*s,-v+.624,.054*s,1)
    anchor(desk,1.083)
    fire(-s*3.504,-v+.59,.114)
    set('gruel27',s*-2.773,.898,.131*s,.938)
    set('hamper27',s*-1.701,-v+.557)
    set('fuel28',-s*(u-.466),.119,s*H,.88)
    set('teahearth27',s*(u-.451),-.669,-s*H)
    set('rushbin29',3.112*s,v-.891,PI,.921)
    set('bench29',s*-2.76,v-.427,PI,.915)
    set('marline27',s*1.687,v-.651)
    break
 }
 case 'drivers29':case 'ford29':{
    const isFord=p.trade==='ford29'
    set('kang28',-2.783,-v+1.089,0,.941,isFord?0xbba290:0xf2ceaa,'brick')
    if(!isFord)set('kang28',2.691,-v+1.116,0,.941,0xb0b9b0,'brick')
    else set('wheelsmith29',3.771,-v+.765,.149,.992)
    set('peg27',-u+.367,v-.975,H,.879)
    set('bench29',-2.276,v-.423,PI,.953)
    fire(u-.561,.327,-H)
    set('casks27',2.686,v-.893,PI)
    set('rakes28',-u+.407,.257,H,.834)
    if(isFord)set('stockwheels29',1.817,-1.899,.2,.881)
    break
 }
 case 'granary29':{
    for(const s of [-1,1]){
       set('rushbin29',s*3.926,-v+.848,0,.907)
       set('rushbin29',s*2.368,-v+.832,-.238*s,.884)
       set('portage27',s*3.771,v-.816,PI,.921)
       set('ricepannier29',s*1.847,v-1.081,PI,.901)
    }
    break
 }
 case 'seam29':
    anchor(set('sewing28',2.786,-v+.516,.076),1.196)
    set('rolls28',-3.667,-v+.659,.018)
    set('braid27',-u+.484,1.251,H)
    set('bench29',3.552,v-.514,PI)
    set('wardlinen27',u-.548,-.475,-H)
    set('bales28',-2.817,v-1.059,PI,.898)
    set('quiltload29',1.577,1.975,PI,.872)
    break
 case 'pulse29':case 'cot29':{
    const medic=p.trade==='pulse29'
    const at=medic?2.617:1.869
    for(const s of [-1,1])set('cot27',at*s,.149,-s*H)
    set('woundcase27',-at,-v+.59,0,medic?.978:.819)
    set('wardlinen27',at,-v+.579)
    set('herbs27',-at,v-.478,PI)
    if(medic)set('teahearth27',at,v-.55,PI)
    else set('supply27',at,v-.623,PI)
    break
 }
 case 'mill29':{
    const stone=set('grind29',-3.693,-1.879,.123,1,0xffffff,'slate')
    anchor(stone,1.192,-3.351,-.327)
    set('rushbin29',-1.618,-v+.884)
    set('winnow27',2.513,-v+1.067,.134)
    set('hamper27',3.995,-v+.637)
    set('portage27',4.845,v-1.127,PI)
    set('bales28',2.731,v-1.091,-.076,.947)
    set('balance29',-2.139,v-.986,PI)
    set('rakes28',-u+.538,2.115,H,.892)
    set('ricepannier29',-3.785,v-.827,PI,.94)
    break
 }
 default: small(ctx,set,anchor,board,lamp,boxes,fire)
 }
 for(const q of p.furniture){
    if(!['balance29','grind29','rushbin29','planes29','ricepannier29','wheelsmith29','flatbread29','winnow27'].includes(q.model))continue
    const x=q.x+(q.x>0?-1:1)*(.273+.292*rad())
    const z=q.z>0?q.z-q.D*.5-.239:q.z+q.D*.5+.237
    attach(null,'shavings29',x,.034,z,rad()*PI,.776+rad()*.361,q.model==='planes29'?0xcd9566:0xebcb94)
 }
}


function small(ctx,set,anchor,board,lamp,boxes,fire){
 const {p,U,V,t,box,draw,element,rod,attach}=ctx
 const u=U-t,v=V-t
 const s=p.x>0?1:-1
 switch(p.trade){
 case 'shuttle29':
    set('supply27',u-.391,v-1.118,-H,.954)
    lamp(boxes(-u+.691,v-.731,.139,.961))
    set('peg27',-u+.339,.257,H,.911)
    set('cases29',u-.691,-v+.687,0,.814)
    board(-1.327,-v+.499,0,['前運班','送到東口','急件另放','空車回轉','每日兩趟'],.873)
    break
 case 'tents29':
    for(const x of [-1.357,1.381]){
      set('rushbin29',x,-2.583,.056,.941)
      set(x>0?'bales28':'rakes28',x,2.367,x>0?PI:H,.881)
    }
    break
 case 'eastroom29':case 'westroom29':{
    const east=p.trade==='eastroom29'
    if(east){
       set('cot27',1.24,-.326,H,.946)
       set('wardlinen27',1.378,v-.543,-.039)
       set('woundcase27',-1.632,-1.139,H,.833)
       set('peg27',-1.591,.939,H)
    }else{
       const ledger=set('wireoffice29',-1.779,-.978,H,.916)
       anchor(ledger,1.263,-.655,-.947)
       board(1.804,-1.679,-H,['接運名冊','及早報信','左把　糧','右把　人','朱家溝'],.961)
       set('bench29',1.768,.706,-H)
       set('woundcase27',-1.907,1.397,H,.968)
    }
    break
 }
 case 'trough29':case 'watch29':
    set('bench29',1.629*s,.575,-s*H,.888)
    set('rakes28',-1.863*s,-.876,s*H,.913)
    set('fuel28',-1.257*s,v-.413,PI,.723)
    set('hamper27',1.334*s,-v+.528)
    break
 case 'relayfield29':
    fire(-1.652,-1.762,H,.907)
    set('gruel27',1.479,-1.582,-H,.914)
    set('bench29',-1.775,1.512,H)
    set('teahearth27',1.339,v-.471,PI,.966)
    set('marline27',1.728,.817,.163)
    break
 case 'supply29':
    for(const a of [-1,1]){
       set('ricepannier29',a*2.534,1.845,PI,.928)
       set(a>0?'gruel27':'balance27',a*2.287,-1.927,.046,.971)
    }
    break
 case 'pump29':
    set('casks27',-1.784,-1.933,.089,.919)
    set('aquavalve27',1.809,-1.868,-H,.956,0xceb99a,'steel')
    anchor(set('stockwheels29',-1.868,1.766,PI),1.008,-1.793,.538)
    set('planes29',1.744,v-.551,PI,.876)
    break
 case 'hay29':
    for(const s of [-1,1]){
      set('bales28',s*1.999,-v+.951,.021,.928)
      set('rushbin29',s*1.989,v-.911,-.179*s,.972)
    }
    break
 default:throw Error('Unfitted workroom '+p.trade)
 }
}
