import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {rng,texture} from './materials.js'
const {sin,cos,abs,min,PI}=Math,H=PI*.5
const oak=0x8b6240,teak=0x624126,reed=0xba945b,charcoal=0x3f3c34,brass=0x996d36
const notes=new Map()
// These are fictional notes left by the people using the building. Keep
// the half-erased Tuesday schedule under the new columns of names.
function slate31(kind){
 if(notes.has(kind))return notes.get(kind)
 const rand=rng(9431037)
 const map=texture(768,448,(c,W,D)=>{
   c.fillStyle='#182521';c.fillRect(0,0,W,D)
   c.textBaseline='middle';c.textAlign='center'
   const writing=(str,x,y,size,colour,rotation=0)=>{
     c.save();c.translate(x,y);c.rotate(rotation);c.fillStyle=colour
     c.font='bold '+size+'px "KaiTi","Microsoft YaHei UI",serif'
     c.fillText(str,0,0)
     c.restore()
   }
   for(let i=0;i<41;i++){
     c.fillStyle='rgba(197,184,150,0.019)'
     c.fillRect(rand()*W-104,rand()*D-22,73+rand()*331,12+rand()*59)
   }
   const lesson=kind==='class'
   const main=lesson?'星 期 二　　　 算 術':'第 三 班　　 收 發 簿'
   writing(main,374,56,38,'#b0b8a9',-.018)
   if(lesson){
     writing('四組同學　每組六人',223,155,32,'#8e9888',-.04)
     writing('6 × 4 ＝ 24',224,234,51,'#a5ac98',.024)
     writing('第一組',158,337,37,'#788579',-.056)
     writing('請留座位',260,389,36,'#cec6a6',-.026)
   }else{
     writing('西院　待領',191,171,52,'#e2d5a7',-.013)
     writing('布巾　拾伍條',224,274,41,'#bdc4aa',.017)
     writing('棉被　　陸床',233,346,41,'#c4c9b4',-.023)
   }
   c.fillStyle='#d5d5bf85'
   c.fillRect(18,96,W-36,3);c.fillRect(421,112,3,302);c.fillRect(601,115,2,297)
   for(let j=0;j<4;j++)c.fillRect(437,182+61*j,296,2)
   for(const [j,a,b]of [[0,'姓名','去處'],[1,'何成','東廂'],[2,'楊春','西院'],[3,'小易','門口'],[4,'　','學堂']]){
     writing(a,507,145+61*j,33,'#d1c9aa',-.037)
     writing(b,671,151+61*j,33,'#ded1aa',.036)
   }
   for(let i=0;i<4230;i++){
     c.fillStyle=i%3?'#1a242152':'#d8dcbe15'
     c.fillRect(rand()*W,rand()*D,rand()*12,.38+rand()*1.17)
   }
 },false)
 const m=new T.MeshStandardMaterial({map,roughness:.92})
 m.name=kind==='class'?'學堂 · 星期二的算術題':'值夜 · 未領布巾'
 notes.set(kind,m)
 return m
}
function station(k,key,q,dx,dz,h){
 const {p,site}=k
 const eye=new T.Vector3(q.X,min(q.box.max.y-.028,q.box.min.y+h),q.Z)
 const standing=new T.Vector3(q.X+dx*(.5*q.W+.871),0,q.Z+dz*(.5*q.D+.871))
 ;(site.xiang31??={})[key]={p,q,eye,standing}
}
function item(k,key,x,z,yaw=0,s=1,level=0,tone=0xfff9f0,mark=null){
 const o=prop19(key),c=cos(yaw),b=sin(yaw)
 const iron=['balance29','fitter28','lathe27'].includes(key)
 const a=k.furniture(key,x-s*(c*o.u+b*o.v),z-s*(c*o.v-b*o.u),yaw,s,tone,
    iron?'steel':'oak',iron?1.183:.863,null,level)
 if(mark)station(k,mark,a.q,Math.round(b),Math.round(c),.914)
 return a.q
}
function custom(k,name,x,z,w,h,d,level=0,m='oak'){
 const {p,chunk}=k
 const q=chunk('furniture',level,x,level*p.rise+.042+h*.5,z,w,h,d,m,oak,{invisible:true,strength:.782})
 p.furniture.push(q);q.model=name
 return q
}
function clipboard(k,x,z,a,kind){
 const {box,draw,rod}=k
 const c=cos(a),s=sin(a),q=custom(k,'classBoard31',x,z,1.912*abs(c)+.633*abs(s),1.982,.633*abs(c)+1.912*abs(s))
 const at=(u,y,v)=>[x+u*c+v*s,y,z+v*c-u*s]
 const slab=(mat,u,y,v,w,h,d,col)=>box(mat,...at(u,y,v),w,h,d,col,q,0,a)
 slab('oak',0,1.412,0,1.882,1.161,.092,teak)
 draw('plane',slate31(kind),...at(0,1.429,.05),1.786,1.026,1,0xffffff,q,0,a)
 for(const side of [-1,1]){
   const u=side*.793
   slab('oak',u,.934,-.067,.082,1.782,.099,teak)
   slab('oak',u,.087,0,.107,.091,.623,oak)
   for(const b of [-1,1])rod(q,at(u,.148,b*.276),at(u,.505,-.051),.037,'oak',oak)
   slab('oak',.911*side,1.419,.056,.062,1.14,.053,oak)
   slab('oak',0,1.419+side*.552,.056,1.89,.068,.066,oak)
   for(const v of [1.89,.975])slab('zinc',side*.911,v,.091,.023,.026,.011,brass)
 }
 slab('oak',0,.859,.136,1.73,.04,.212,oak)
 slab('linen',-.317,.92,.153,.209,.063,.081,0x69584a)
 for(let i=0;i<4;i++)draw('tube','paper',...at(.125+.142*i,.894,.138+.038*sin(i)),.013,.083,.013,0xe9e2be,q,0,a,H)
 return q
}
function stretcher(k,x,z){
 const {box,rod,draw}=k
 const q=custom(k,'carryFrame31',x,z,.875,.954,2.43)
 for(const s of [-1,1]){
   const X=x+s*.351,Z=z+s*.658
   draw('tube','oak',X,.78,z,.036,2.428,.036,oak,q,H)
   for(const side of [-1,1]){
     const xx=x+side*.327
     rod(q,[x+side*.384,.048,Z],[x-side*.362,.718,Z+.091],.049,'oak',teak)
     for(let j=0;j<6;j++)draw('tube','jute',x+side*.35,.78,z+(.971+j*.031)*s,.043,.029,.043,reed,q,H)
   }
   box('oak',x,.709,Z,.811,.087,.096,teak,q)
   draw('tube','zinc',x,.393,Z,.022,.267,.021,brass,q,H)
   for(let j=0;j<9;j++){
     const v=z+(j-4)*.188
     draw('tube','linen',X,.779,v,.047,.122,.047,0xc3b38d,q,H)
   }
 }
 for(let i=-3;i<=3;i++){
   const Y=.748+.005*i*i
   box('linen',x+i*.1,Y,z,.107,.021,1.816,i%2?0xbcae8c:0xbaa887,q,0,0,.093*i)
 }
 for(let j=-1;j<=1;j++)box('jute',x,.759,z+.584*j,.739,.034,.067,0x826843,q)
 draw('tube','linen',x,.855,z+.693,.11,.514,.107,0xb4a78a,q,0,0,H)
 for(const s of [-1,1])draw('rim','jute',x+.146*s,.854,z+.693,.114,.11,.107,teak,q,0,H)
 return q
}
function towelRail(k,x,z,ink){
 const {box,draw,rod}=k,q=custom(k,'dressingRail31',x,z,.663,1.983,2.088)
 for(const side of [-1,1]){
   const u=z+.906*side
   box('oak',x,.116,u,.629,.146,.118,teak,q)
   draw('tube','oak',x,1.027,u,.044,1.908,.044,oak,q)
   for(let j=0;j<4;j++)draw('tube','jute',x,1.841+.028*j,u,.07,.025,.07,reed,q)
   for(const s of [-1,1])rod(q,[x+s*.263,.149,u],[x,.468,u],.037,'oak',teak)
 }
 draw('tube','oak',x,1.921,z,.042,2.088,.042,teak,q,H)
 for(let i=-1;i<=1;i++){
   const Z=z+i*.536,L=1.122+i*.119
   for(let j=0;j<11;j++){
     const u=Z+(j-5)*.041,h=L+.029*cos(j*1.12),X=x+.026*sin(j*1.12)
     const c=i===0?ink:0xc9bda4
     box('linen',X,1.931-h*.5,u,.099,h,.044,c,q,0,.194*cos(j*1.12))
     draw('tube','linen',x,1.936,u,.072,.048,.066,c,q,H)
     for(const n of [1,2])box('linen',X,1.942-h+n*.042,u,.107,.016,.045,0x414e5b,q)
   }
 }
 return q
}
function observation(k){
 const {p,box,draw,rod}=k
 const x=1.477,z=-2.664,y=p.rise
 const q=custom(k,'glassStand31',x,z,.967,1.548,1.071,1)
 for(let j=0;j<3;j++){
   const a=2*PI*j/3,X=x+.484*sin(a),Z=z+.472*cos(a)
   rod(q,[X,y+.018,Z],[x+.047*sin(a),y+1.377,z+.039*cos(a)],.031,'oak',oak)
   draw('tube','zinc',X,y+.108,Z,.038,.168,.034,brass,q)
   rod(q,[X,y+.058,Z],[x,y+.536,z],.016,'wire',brass,true)
 }
 draw('tube','steel',x,y+1.34,z,.108,.083,.106,charcoal,q)
 for(const s of [-1,1]){
   draw('tube','steel',x+.063*s,y+1.459,z,.057,.219,.057,charcoal,q,H)
   draw('tube','zinc',x+.063*s,y+1.458,z-.097,.069,.098,.068,brass,q,H)
   draw('tube','glass',x+.063*s,y+1.458,z-.147,.061,.008,.061,0x637582,q,H)
   draw('tube','zinc',x+.063*s,y+1.458,z+.123,.036,.087,.037,0x443c34,q,H)
 }
}
let brazier
function warmer(k,q){
  // The old stool has a free corner between the bamboo ladle and bucket
  // straps. Its local transform is authoritative even after a mesh repack.
  const {p,draw,box}=k,m=q.records[0].matrix
  const at=(x,y,z)=>{
    const v=new T.Vector3(x,y,z).applyMatrix4(m)
    return [p.u(v.x,v.z),v.y,p.v(v.x,v.z)]
  }
  if(!brazier){
    const profile=[[.001,.003],[.071,.003],[.076,.008],[.081,.016],[.093,.066],[.089,.099],[.083,.105],[.078,.101],
      [.082,.072],[.069,.021],[.003,.018]]
    brazier=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24)
    brazier.name='白沙街 · 小銅手爐'
  }
  const x=.151,z=.058,y=.428
  draw('tube','ceramic',...at(x,y,z),.109,.009,.109,0x847965,q)
  draw(brazier,'zinc',...at(x,y,z),1,1,1,0x945d31,q)
  draw('tube','slate',...at(x,y+.078,z),.078,.011,.077,0x453931,q)
  for(let i=0;i<11;i++){
    const a=i*PI*2/11
    draw('chip',i%4?'dust':'shine',...at(x+.047*cos(a),y+.089,z+.046*sin(a)),.016,.009,.012,
      i%4?0x4a3627:0x943812,q,.044,i*.618)
  }
  for(let i=-3;i<=3;i++){
    const span=2*Math.sqrt(.078*.078-(i*.019)**2)
    box('zinc',...at(x+i*.019,y+.107,z),span,.004,.007,brass,q)
    box('zinc',...at(x,y+.112,z+i*.019),.008,.006,span,brass,q)
  }
  draw('rim','zinc',...at(x,y+.109,z),.081,.081,.07,brass,q,H)
  // Damp slips and a carpenter's pencil are on the other edge.
  for(let i=0;i<3;i++){
    const X=.029+.042*i,Z=.35+.008*i
    box('paper',...at(X,y+.004+.002*i,Z),.112,.003,.048,i===2?0xd0b894:0xa18b67,q,0,.133-.06*i)
    for(let j=0;j<3;j++)box('oak',...at(X,y+.006+.002*i,Z-.029+j*.018),.003,.002,.023,0x544332,q)
  }
  box('oak',...at(.211,y+.013,.323),.123,.012,.014,0x986438,q,0,.423)
}
function lamps31(k){
 const {p,site,chunk,draw,rod,eaves,U}=k
 for(let level=0;level<p.levels;level++){
   const F=p.rise*level,x=p.levels>1?.352:U>4?U*.411:0
   const height=F+(p.genre==='school'?2.746:2.465),z=.381
   const top=F+eaves-.214
   const lamp=chunk('lamp',level,x,height,z,.36,.291,.36,'steel',charcoal,{ray:true,strength:.13,invisible:true})
   rod(lamp,[x,top,z],[x,height+.119,z],.009,'wire',0x383127,true)
   draw('tube','zinc',x,height+.079,z,.041,.154,.041,brass,lamp)
   draw('conic','zinc',x,height+.024,z,.181,.042,.181,0x345345,lamp)
   draw('conic','zinc',x,height+.071,z,.096,.044,.097,0x456151,lamp)
   draw('rim','ceramic',x,height+.009,z,.182,.182,.046,0x988e7c,lamp,H)
   draw('round','shine',x,height-.066,z,.044,.068,.044,0xffcb78,lamp)
   for(let j=0;j<6;j++){
     const a=PI*j/3,X=x+cos(a)*.068,Z=z+sin(a)*.068
     rod(lamp,[X,height,Z],[X,height-.112,Z],.004,'steel',charcoal,true)
     rod(lamp,[X,height-.112,Z],[x,height-.162,z],.004,'steel',charcoal,true)
   }
   site.lamps.push({part:lamp,x:p.x+x,y:height-.121,z:p.z+z,p,level,power:p.genre==='school'?1.646:1.319})
 }
}
export function xiangRooms31(k){
 const {p}=k
 const put=(...args)=>item(k,...args)
 const work=(key,x,z,a=0,s=1)=>put(key+'31',x,z,a,s,0,0xffffff,key)
 lamps31(k)
 switch(p.trade){
   case 'post':
     put('reelcart28',1.614,-1.817,H,.973)
     put('wireoffice29',1.768,.538,-H,.954)
     put('supply27',2.021,2.886,-H,.916)
     put('cases29',1.502,2.434,-H,.873,1)
     put('telegraph27',1.757,.213,-H,1,1)
     observation(k)
     break
   case 'brickwork':
     work('brickwork',-1.788,.421,H)
     put('fitter28',1.637,-1.671,0,.866)
     put('tooljack29',1.723,1.841,0,1)
     put('marline27',-1.847,-1.774,0,.986)
     put('shavings29',-1.702,1.976,0,.891)
     break
   case 'wire':
     put('exchange28',1.799,.219,-H,.962,0,0xfff6e4,'wire')
     put('reelcart28',-1.774,-1.768,H,1)
     put('wireoffice29',-1.812,.734,H,.973)
     put('supply27',1.643,-1.859,0,.987)
     put('portage27',1.711,1.811,0,.738)
     break
   case 'cotton':
     put('creel28',1.933,-1.575,-H,1)
     put('bales28',-1.646,1.665,0,.876)
     put('rolls28',1.824,1.436,-H,1)
     put('braid27',-1.753,-1.643,0,.956)
     break
   case 'ginger':
     work('ginger',-2.443,1.551,PI)
     put('kettle27',2.336,1.783,PI,.976)
     put('bench29',2.772,-1.827,0,1)
     put('canteen29',-2.186,-1.637,.079,.994)
     put('fuel28',3.75,.316,-H,.864)
     put('bowl29',-3.694,1.899,H,.874)
     break
   case 'joiner':
     put('planes29',-2.128,1.949,PI,.969)
     put('stockwheels29',3.688,-1.656,0,.91)
     put('wheelsmith29',2.455,1.533,PI,1)
     put('tooljack29',1.53,-1.894,0,.873)
     put('shavings29',-2.058,.957)
     station(k,'frame',stretcher(k,-3.704,-.487),1,0,.733)
     break
   case 'buckets':
     warmer(k,work('buckets',1.857,.243,-H))
     put('pickles28',-1.831,.873,H,.967)
     put('rakes28',-1.994,-1.546,H,.834)
     put('casks27',1.719,-1.754,0,.833)
     put('marline27',1.946,1.937)
     break
   case 'umbrella':
     work('umbrella',1.932,.244,-H)
     put('rolls28',-1.811,2.087,H,.952)
     put('braid27',-1.818,-2.242,H,1)
     put('planes29',1.727,-2.568,0,.865)
     put('bench29',1.764,2.461,PI,.792)
     break
   case 'noodles':
     put('steamer27',1.922,.772,-H,.958)
     put('flatbread29',-1.952,-1.576,0,.897)
     put('canteen29',-1.846,1.647,PI,1)
     put('teahearth27',1.819,-1.728,0,.981)
     break
   case 'binder':
     put('supply27',2.381,-1.222,-H,.963)
     put('printing29',-1.987,-.132,H,.841)
     put('books27',1.985,1.417,PI,1)
     put('ration29',-1.994,1.628,0,.816)
     break
   case 'dressing':
     put('sewing28',-2.193,1.868,PI,.972)
     put('wardlinen27',1.902,1.895,PI,1.062,0,0xffffff,'linen')
     put('bales28',-2.042,-1.622,.084,.968)
     put('rolls28',2.186,-1.847,0,.959)
     towelRail(k,-3.904,.318,0xd9cbae)
     put('supply27',4.072,-.418,-H,1)
     break
   case 'wash':
     towelRail(k,-1.656,.044,0x5a6567)
     put('pickles28',1.556,1.994,0,.739)
     put('wardlinen27',1.644,-1.911,0,1.059)
     put('hamper27',-1.648,-2.183,0,1.102)
     put('cases29',-1.708,2.15,0,.923)
     break
   case 'reading':
     clipboard(k,-1.484,-3.683,0,'supply')
     for(const side of [-1,1])for(const z of [-1.689,1.786])put('lesson27',side*1.737,z,0,.943)
     put('books27',1.698,-3.646,0,1)
     put('supply27',1.651,3.788,PI,1)
     put('bench29',-1.596,3.478,PI,.848)
     break
   case 'kitchen':
     put('stove28',-1.645,-2.28,H,.902)
     put('fuel28',-1.914,.066,H,.95)
     put('gruel27',1.684,-2.348,-H,.883)
     put('kettle27',-1.768,2.311,H,.978)
     put('teahearth27',1.918,2.49,-H,1)
     break
   case 'schoolAid':
     work('schoolAid',-2.339,1.893,PI)
     put('wardlinen27',2.171,1.843,PI,1.095)
     put('cases29',1.926,-1.59,.094,1)
     put('bench29',-2.084,-1.741,0,.987)
     clipboard(k,-4.13,-.189,H,'class')
     stretcher(k,4.002,-.417)
     break
   case 'letter':
     put('lesson27',1.657,1.532,PI,1.027,0,0xfff0dd,'register')
     put('lesson27',1.611,-1.53,0,1)
     put('books27',-1.828,-1.787,0,1.034)
     put('supply27',3.382,-.672,-H,1.014)
     put('peg27',-1.932,1.772,PI,.929)
     put('bench29',-3.249,-.504,H,.979)
     break
 }
}
