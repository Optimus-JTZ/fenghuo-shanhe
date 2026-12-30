import * as T from '../vendor/three.module.js'
import {teach29} from './school29.js'
import {chalk} from './indoor27.js'
const {sin,cos,PI,abs}=Math,H=PI*.5
export function fitLine29(ctx){
 const {site,p,U,V,t,box,draw,rod,furniture,attach,element}=ctx,u=U-t,v=V-t
 function list(x,z,a,lines,s=1){
   const {q,y}=furniture('roster27',x,z,a,s)
   draw('plane',chalk({site},lines),x+.0395*s*sin(a),y+1.26*s,z+.0395*s*cos(a),1.232*s,.871*s,1,0xffffff,q,0,a)
   return q
 }
 const shelf=(key,x,z,a,s)=>furniture(key,x,z,a,s,0xffffff,'steel',1.114)
 const crate=(x,z,a,s=1)=>furniture('railbox28',x,z,a,s)
 const id=p.trade
 if(id==='departure29'){
   const desk=furniture('tickets29',-2.925,-v+.552,0)
   site.stationdesk29={p,q:desk.q,standing:new T.Vector3(p.x-2.886,0,p.z-v+2.035),
    eye:new T.Vector3(p.x+desk.x+.021,1.158,p.z+desk.z+.508)}
   shelf('balance29',2.261,-v+.874,.083)
   list(3.964,-v+.556,-.192,['客車停開','行李暫存','請留姓名','須憑票領取','八月二十'])
   for(const s of [-1,1])for(let j=0;j<2;j++)furniture('bench29',s*2.581,v-.454-j*1.382,PI,1,j?0xcbb57f:0xdec0a9)
   const c=crate(-4.285,1.631,.151,.807)
   attach(c.q,'oilbox29',-4.271,c.q.box.max.y,1.581,-.637,.817)
   crate(4.254,1.721,.012,.853)
 }else if(id==='roundhouse29'){
   shelf('lathe27',-2.921,-v+.754,0,.995)
   shelf('drillpress28',-3.856,1.828,-.262,.923)
   shelf('fitter28',-2.406,v-.802,PI,.921)
   shelf('drivers28',2.693,-v+1.213,-.041,1)
   list(4.195,1.727,-H,['機修間','軸瓦六副','開口扳手兩把','有一把缺口','交趙師傅'])
   shelf('piston27',2.513,v-.973,PI,.867)
 }else if(id==='points29'){
   const levers=shelf('lever29',1.684,-1.432,0,.769)
   site.levers29={p,q:levers.q,eye:new T.Vector3(p.x+1.64,1.364,p.z-1.557),standing:new T.Vector3(p.x+1.131,0,p.z-.219)}
   furniture('wireoffice29',-1.73,1.482,PI,.705)
   list(-1.721,-1.703,0,['行車簿','西站未回電','請重撥三次','交班時查明','甲班'],.887)
   crate(1.601,1.484,-.023,.733)
 }else if(id==='school29'){
   for(const x of [-1.463,1.418])for(let j=0;j<2;j++)furniture('lesson27',x,-.012+j*1.226,PI,.964,j?0xe6be89:0xfbe3bb)
   site.blackboard29={p,q:list(-1.491,-2.207,.047,['識字班','山　口　人','二　十　日','寫在舊票上','念給家裡聽']),standing:new T.Vector3(p.x-.742,0,p.z-1.181),eye:new T.Vector3(p.x-1.491,1.371,p.z-2.18)}
   furniture('books27',1.464,-2.027,-.119)
   furniture('bench29',-1.973,2.233,PI,.435)
   teach29(ctx)
 }else if(id==='print29'){
   furniture('books27',1.757,-1.239,-.096,.936)
   const print=furniture('printing29',-1.821,-.587,H,.971)
   site.press29={p,q:print.q,eye:new T.Vector3(p.x-1.743,1.009,p.z-.572),
     standing:new T.Vector3(p.x-.551,0,p.z-.589)}
   furniture('braid27',1.742,.79,-H,.771)
   crate(-1.653,1.213,.071,.853)
 }else if(id==='shoes29'){
   furniture('sewing28',-1.724,1.482,PI,.885)
   furniture('braid27',1.743,1.613,-H,.891)
   furniture('rolls28',1.611,-1.59,0,.734)
   furniture('bench29',-1.711,-1.552,H,.781)
 }else if(id==='aid29'){
   for(const s of [-1,1]){
     furniture('cot27',-3.651,s*2.587,0)
     furniture('cot27',2.827,s*1.382,0,.941)
     furniture('wardlinen27',-1.618,s*2.868,PI,.979)
   }
   furniture('herbs27',4.873,-2.883)
   furniture('teahearth27',4.826,2.968,PI)
   furniture('woundcase27',2.571,-2.791,.023,.911)
   const q=list(-5.559,1.787,H,['救護所','夜裡不要點燈','拿白布引路','最裡邊留空','等擔架來'])
   site.lastpaper29={p,q,eye:new T.Vector3(p.x-5.476,1.365,p.z+1.794),standing:new T.Vector3(p.x-4.339,0,p.z+1.316)}
 }else if(id==='relaypass29'){
   furniture('casks27',-3.729,2.312,PI,.961)
   furniture('sleeper27',2.972,-2.226,0,1)
   furniture('supply27',-2.821,-2.682,-.062,.966)
   furniture('barrow27',3.212,1.279,.157,.844)
   furniture('reelcart28',1.961,2.372,-.149)
   list(-4.782,-1.616,H,['接運','一班去東口','二班守橋洞','三班抬人','擔架不夠'],.931)
 }else if(id==='garage29'){
   for(const s of [-1,1]){
     shelf('piston27',s*1.699,-1.973,-s*H,.743)
     crate(s*1.751,2.712,0,.813)
   }
   shelf('fitter28',-1.891,.684,H,.886)
   shelf('balance29',1.617,.369,-H,.812)
 }else if(id==='store29'){
   for(const s of [-1,1]){
     furniture('bales28',1.627,2.341*s,0,.921)
     furniture('railbox28',-1.732,s*2.661,0,.961)
   }
   furniture('casks27',-1.614,.601,0,.856)
   furniture('bench29',1.83,.13,-H,.913)
 }else if(id==='tool29'){
   shelf('drillpress28',-2.909,-1.967,0,.872)
   shelf('fitter28',-3.294,1.072,H,.885)
   furniture('fuel28',2.662,-2.321,0,1)
   shelf('drivers28',2.569,.906,PI,.92)
 }else if(id==='mule29'){
   for(const s of [-1,1]){
     furniture('casks27',s*3.958,s*2.187,0,.882)
     furniture('sheaves27',s*3.866,-s*2.054,0,.82)
     furniture('fuel28',s*2.087,s*2.477,0,.751)
   }
   furniture('rakes28',4.528,.069,-H,.86)
   furniture('barrow27',-2.164,-.275,.012,.803)
 }
}
