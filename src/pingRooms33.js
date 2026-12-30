import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {texture,rng} from './materials.js'
const {sin,cos,abs,min,PI}=Math,H=PI*.5
const red=0x933921,oak=0x906541,dark=0x4d301b,brass=0x9f7746,iron=0x77604b
function job(k,key,q,a,h=.915){
 const {p,site}=k
 const standing=new T.Vector3(q.X+Math.round(sin(a))*(q.W*.5+.867),0,q.Z+Math.round(cos(a))*(q.D*.5+.867))
 const eye=new T.Vector3(q.X,min(q.box.min.y+h,q.box.max.y-.044),q.Z)
 ;(site.ping33??={})[key]={p,q,eye,standing}
}
function shelter(k,key,dx,dz){
 const {p,site}=k,q=p.panels.find(q=>q.bearing&&q.axis===0&&q.side<0)
 const standing=new T.Vector3(p.x+dx,0,p.z+dz)
 ;(site.ping33??={})[key]={p,q,standing,eye:standing.clone().setY(.846),casualty33:true,label:p.name}
}
function put(k,key,x,z,a=0,s=1,anchor=null,level=0,tone=0xfff4db){
 const o=prop19(key)
 const metal=['fitter28','lathe27','motors27','pump33','balance29','hydrant33'].includes(key)
 const X=x-s*(o.u*cos(a)+o.v*sin(a)),Z=z-s*(o.v*cos(a)-o.u*sin(a))
 const {q}=k.furniture(key,X,Z,a,s,tone,metal?'steel':'oak',metal?1.318:.89,null,level)
 if(anchor)job(k,anchor,q,a)
 return q
}
function fixture(k,key,x,z,w,d,h,metal=false,level=0){
 const q=k.part('furniture',level,x,.038+h*.5+level*k.p.rise,z,w,h,d,metal?'steel':'oak',metal?iron:oak,{invisible:true,strength:metal?1.345:.884})
 q.model=key;k.p.furniture.push(q)
 return q
}
const notices=new Map()
function sheet(mode){
 if(notices.has(mode))return notices.get(mode)
 const rand=rng(132115)
 const lines=mode==='book'?['寄　存','書袋　　丙十七','課本　四冊','油紙傘　一把']:mode==='mill'?['交　班','機　　號　　　七','扳手　壹　　水房','工牌　貳　　待查']:
  mode==='dock'?['待　領','北岸　水房','掛號　四件','封緘　待核']:['點　交','印章　二　　簿冊　六','抽屜一具　　舊鎖一把','經手　　　魏來喜']
 const map=texture(576,398,(c,W,D)=>{
   c.fillStyle=mode==='book'?'#c6b78c':'#ceb991';c.fillRect(0,0,W,D)
   c.strokeStyle='#6f2d20';c.lineWidth=3;c.strokeRect(18,18,W-36,D-36)
   c.fillStyle='#413025';c.textAlign='center';c.textBaseline='middle'
   lines.forEach((txt,i)=>{
      c.font='bold '+(i?37:49)+'px KaiTi,STKaiti,SimSun,serif'
      c.fillText(txt,W*.5,63+i*89,W-73)
      if(i<3)c.fillRect(32,112+i*88,W-62,i?1:3)
   })
   c.strokeStyle='#913719';c.lineWidth=4;c.strokeRect(459,266,75,79)
   c.fillStyle='#8c301e';c.font='bold 38px KaiTi, SimSun, serif';c.fillText('收',495,308)
   for(let i=0;i<4300;i++){
      c.fillStyle=i%2?'#61381b13':'#f5efdc19'
      c.fillRect(rand()*W,rand()*D,1+rand()*9,.54+rand()*1.44)
   }
 },false)
 const mat=new T.MeshStandardMaterial({map,roughness:.88})
 mat.name='冬月 · '+lines[0]
 notices.set(mode,mat);return mat
}
function ledger(k,x,z,a,mode){
 const {box,draw,rod}=k
 const c=cos(a),s=sin(a)
 const q=fixture(k,'ledger'+mode+'33',x,z,1.712*abs(c)+.836*abs(s),.836*abs(c)+1.712*abs(s),1.867)
 const at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c]
 const strip=(m,u,y,v,w,h,d,t)=>box(m,...at(u,y,v),w,h,d,t,q,0,a)
 for(const b of [-1,1]){
   const U=.724*b
   for(const side of [-1,1])strip('oak',U,.427,.306*side,.069,.784,.074,dark)
   strip('oak',U,.453,0,.074,.089,.747,oak)
   strip('oak',U,1.074,-.354,.073,1.615,.077,oak)
   rod(q,at(U,.572,.237),at(U,.777,-.196),.033,'oak',dark)
 }
 strip('oak',0,.806,0,1.702,.087,.824,oak)
 strip('oak',0,.698,.312,1.56,.142,.081,dark)
 strip('oak',0,1.403,-.319,1.484,.987,.063,dark)
 draw('plane',sheet(mode),...at(.01,1.409,-.281),1.307,.893,1,0xfff3d8,q,0,a)
 for(let j=0;j<12;j++){
    const X=.44+.036*sin(j*3.172)
    strip('paper',X,.853+.008*j,.089,.481,.007,.229,j%2?0xbeae8e:0xdacaa6)
 }
 const book=prop19('shiftbook29')
 draw(book.g,book.mat,...at(-.114,.851-book.low,.117),1,1,1,0xfff9e1,q,0,a-.071)
 strip('oak',-.498,.878,.149,.12,.056,.12,red)
 strip('oak',-.498,.921,.149,.068,.097,.066,brass)
 draw('round','oak',...at(-.498,.989,.149),.05,.036,.05,0x714627,q)
 return q
}
function clocks(k,x,z){
 const {box,draw,rod}=k
 const q=fixture(k,'clockBank33',x,z,.654,1.188,2.151)
 const tint=[0x412719,0x593623]
 box('oak',x,1.109,z,.407,2.073,1.129,dark,q)
 for(const s of [-1,1]){
   const Z=z+s*.281
   box('oak',x-.207,1.097,Z,.094,1.958,.504,tint[s>0?1:0],q)
   draw('tube','ceramic',x-.259,1.687,Z,.206,.044,.206,0xd9c69e,q,0,0,H)
   draw('rim','zinc',x-.284,1.687,Z,.218,.221,.194,brass,q,0,H)
   for(let j=0;j<12;j++){
      const a=PI*j/6
      draw('tube','steel',x-.287,1.687+.167*cos(a),Z+.167*sin(a),.011,.013,.011,iron,q,0,0,H)
   }
   for(const [a,r] of [[PI*1.667,.137],[s===1?PI*.394:PI*.267,.089]]){
      rod(q,[x-.298,1.687,Z],[x-.298,1.687+r*cos(a),Z+r*sin(a)],.007,'steel',dark)
   }
   box('oak',x-.243,.862,Z,.054,.926,.433,0x29170f,q)
   draw('tube','zinc',x-.291,.996,Z,.015,.628,.015,brass,q)
   draw('tube','zinc',x-.291,.671,Z,.106,.029,.113,brass,q,0,0,H)
   box('glass',x-.324,.91,Z,.017,.902,.346,0xcdb995,q)
   for(const h of [.287,1.401,1.969])box('oak',x-.241,h,Z,.155,.076,.54,oak,q)
 }
 box('oak',x,.087,z,.631,.096,1.175,oak,q)
 box('oak',x,2.111,z,.568,.167,1.171,oak,q)
}
function switchboard(k,x,z,turbine=false){
 const {box,rod,draw}=k
 const q=fixture(k,'leverChest33',x,z,.842,1.783,1.694,true)
 const colour=turbine?0x496156:0x664438
 box('slate',x,.142,z,.84,.231,1.779,0x827565,q)
 box('zinc',x,.681,z,.728,.846,1.613,colour,q)
 for(const s of [-1,1]){
   const Z=z+s*.407
   box('zinc',x+.367,.665,Z,.044,.747,.687,0x625a46,q)
   for(let j=-3;j<=3;j++)box('steel',x+.396,.719+.067*j,Z,.029,.02,.392,0x392c23,q)
   for(const d of [-1,1])box('zinc',x+.416,.479,Z+.29*d,.033,.056,.044,brass,q)
 }
 box('zinc',x-.251,1.364,z,.207,.667,1.664,colour,q)
 for(let i=-2;i<=2;i++){
   const Z=z+i*.309
   draw('tube','ceramic',x-.122,1.439,Z,.114,.057,.114,0xd7c8a5,q,0,0,H)
   draw('rim','zinc',x-.093,1.439,Z,.124,.124,.095,brass,q,0,H)
   rod(q,[x-.087,1.424,Z],[x-.087,1.47,Z+.057*sin(i*1.91)],.006,'steel',red)
   const X=x+.073+.103*sin(i*1.397)
   draw('tube','zinc',x+.092,1.118,Z,.048,.182,.048,iron,q,0,0,H)
   rod(q,[x+.107,1.153,Z],[X,1.379,Z],.013,'zinc',brass)
   draw('round','oak',X,1.397,Z,.033,.031,.034,i%3?dark:red,q)
 }
 return q
}
function books(k,x,z){
 const {box,draw,rad}=k
 const q=fixture(k,'bookPress33',x,z,.692,1.807,1.941)
 for(let s of [-1,1]){
   const X=x+s*.284
   for(let a of [-1,1])box('oak',X,1.008,z+.85*a,.073,1.934,.069,dark,q)
 }
 for(let j=0;j<5;j++){
   const y=.113+j*.437
   box('oak',x,y,z,.674,.058,1.798,oak,q)
   if(j===4)continue
   for(let i=0;i<4;i++){
     const Z=z+(i-1.5)*.388
     const n=3+~~(rad()*4)
     const tint=[0x314955,0x7a5942,0x8e643c,0x494a3f][~~(4*rad())]
     for(let b=0;b<n;b++){
       const X=x+.013*cos(b*3+i),Y=y+.059+.055*b
       box('paper',X,Y,Z,.431,.048,.303,b%2?0xc4ad83:0xd6bf95,q)
       box('linen',X,Y+.023,Z,.44,.012,.314,tint,q)
       box('linen',X-.204,Y,Z,.045,.055,.315,tint,q)
     }
     for(const d of [-1,1])box('jute',x,y+.043+.055*n,Z+.099*d,.449,.012,.015,0xb89860,q)
   }
 }
}
export function pingRooms33(k){
 const {p}=k
 const place=(...v)=>put(k,...v)
 const desk=(name,x,z,a,s=1)=>place(name+'33',x,z,a,s,name,0,0xffffff)
 switch(p.trade){
   case 'bridgeHouse':
      job(k,'bridgeRoom',switchboard(k,-1.811,.047),H,1.152)
      place('supply27',-1.973,-2.919,H,.911)
      place('wireoffice29',-1.772,2.218,H,.944)
      place('telegraph27',-1.91,-2.226,H,.997,null,1)
      place('bench29',-1.953,.429,H,.97,null,1)
      place('books27',-1.854,2.659,H,.955,null,1)
      break
   case 'hydrant':
      desk('hydrant',1.834,2.493,-H)
      switchboard(k,-1.925,-2.368,true)
      place('piston27',1.809,-2.551,-H,.967)
      place('reelcart28',-1.816,1.65,H,.944)
      place('fitter28',-1.544,3.572,0,.914)
      break
   case 'watch':
      desk('watch',-2.191,2.111,PI)
      clocks(k,3.829,.251)
      place('books27',-3.155,-2.336,0,.968)
      place('bench29',1.987,-2.452)
      place('supply27',-4.032,.316,H)
      ledger(k,1.996,2.084,PI,'dock')
      place('cases29',-1.399,-2.213,0,.907)
      break
   case 'dispatch':
      job(k,'dispatch',ledger(k,2.107,2.517,PI,'dock'),PI)
      place('wireoffice29',-1.937,-2.561)
      place('books27',-2.576,1.723,.201)
      place('portage27',2.326,-2.341,.071,.988)
      place('supply27',4.002,-1.289,-H)
      place('bench29',-3.859,2.169,H,.861)
      place('roster27',3.893,2.024,-H,.967)
      break
   case 'refuge':
      shelter(k,'shelterL',-.459,.41)
      place('cot27',-2.054,-2.167,H,.946)
      place('wardlinen27',2.011,-2.583,0,1)
      place('woundcase27',2.091,2.736,PI,.932)
      place('bench29',-2.112,2.311,H,.962)
      place('peg27',-2.436,-.078,H)
      break
   case 'stevedore':
      shelter(k,'shelterR',.493,.404)
      place('bench29',-2.193,2.013,H)
      place('cases29',2.078,-2.493,H)
      place('casks27',-2.312,-2.577,0,.819)
      place('kettle27',2.209,2.742,PI)
      place('supply27',2.749,.215,-H)
      break
   case 'pump':
      desk('pump',1.713,-.336,-H)
      switchboard(k,-1.796,1.095,true)
      place('reelcart28',-1.832,-1.464,H)
      place('tooljack29',1.718,1.754,-H,.912)
      break
   case 'wind':
      place('lathe27',-1.926,.265,H,.953)
      place('motors27',1.976,-.531,-H,.927)
      place('tooljack29',-1.7,-1.721,.11,.92)
      place('reelcart28',1.932,1.609,0,.933)
      break
   case 'parts':
      place('fitter28',2.079,1.058,-H)
      place('lathe27',-2.022,-.728,H)
      place('supply27',2.62,-1.067,-H)
      place('portage27',-1.769,1.602,0,.835)
      break
   case 'badge':
      desk('badge',-2.018,1.713,PI)
      ledger(k,2.012,-1.861,0,'mill')
      place('peg27',3.834,.032,-H,1.046)
      place('books27',2.071,1.929,PI,.997)
      place('bench29',-2.197,-1.694,0,1.011)
      place('supply27',-3.757,.199,H)
      break
   case 'radio':
      shelter(k,'shelterR',.376,.121)
      place('wireoffice29',-2.087,1.871,PI,.994,'radio')
      place('exchange28',2.277,-1.706)
      place('reelcart28',-3.533,-1.391,H,.943)
      place('bench29',2.281,1.773,PI)
      place('cases29',-1.642,-1.702,0,.812)
      break
   case 'workers':
      shelter(k,'shelterL',.331,.269)
      place('flatbread29',1.944,-2.646,0,1)
      place('kettle27',-1.922,-2.719,0,.979)
      place('bench29',1.945,2.996,PI,.943)
      place('canteen29',-1.776,1.884,PI,1.061)
      place('fuel28',-2.415,-.427,H,.92)
      break
   case 'school':
      desk('school',-2.026,2.619,PI)
      books(k,3.423,2.324)
      ledger(k,1.871,-2.483,0,'book')
      place('lesson27',-1.943,-2.232,0,1.031)
      place('lesson27',2.075,2.392,PI)
      place('books27',-3.432,-1.584,H)
      break
   case 'mail':
      desk('mail',1.983,2.37,PI)
      books(k,-3.552,-1.867)
      place('books27',2.146,-2.349,0,1)
      place('bench29',-2.367,2.173,PI,.987)
      place('peg27',3.713,.11,-H)
      place('lesson27',-2.019,-2.308)
      break
   case 'register':
      job(k,'register',ledger(k,-1.748,-1.631,H,'transfer'),H)
      place('wireoffice29',1.786,-1.834,-H)
      place('books27',1.693,2.546,PI)
      place('bench29',-1.773,1.678,H)
      place('supply27',-2.044,.089,H,.819)
      break
   case 'tea':
      place('kettle27',-1.898,.392,H,1,'tea')
      place('teahouse30',1.727,-1.44,-H,.939)
      place('bench29',1.827,1.625,-H)
      place('canteen29',-1.799,-2.342,0,1)
      place('fuel28',-1.839,2.684,PI,.881)
      break
   case 'press':
      place('printing29',1.941,-.151,-H,1,'press')
      books(k,-2.332,1.131)
      place('books27',-1.759,-1.873)
      place('lesson27',1.631,1.898,PI,.921)
      break
   case 'binding':
      books(k,-2.289,-.955)
      place('sewing28',1.857,-.848,-H,.906)
      place('books27',1.973,1.537,PI,1.013)
      place('bench29',-1.862,1.64,PI,.884)
      break
 }
}
