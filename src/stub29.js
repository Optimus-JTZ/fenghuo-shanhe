import {rng} from './materials.js'
const {sin,cos,PI}=Math
const tears=[
 [4,2,-2,4,-1,-24,-21,-27,-11,9,18,21,24,17,15,4,5,-4,-6,-1,5],
 [3,8,6,15,20,24,11,-3,-6,-12,-18,-26,-24,-17,-9,0,9,13,16,10,7],
 [3,11,2,1,-3,8,15,18,12,13,15,9,0,-8,-14,-25,-28,-20,-11,-6,3]
]
const gold='#f5d59c',ink='#2c2920',red='#9e3c25'
function line(c,a,b,e,f,width=1.5,color=ink){
 c.beginPath();c.moveTo(a,b);c.lineTo(e,f);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function label(c,txt,x,y,w,color=ink,font='KaiTi,STKaiti,SimSun,serif',max=900){
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+w+'px '+font;c.fillStyle=color;c.fillText(txt,x,y,max)
}
function torn(c,which,dx,dy,width,upper,rotation,stamp){
 c.save();c.translate(dx,dy);c.rotate(rotation)
 const k=width/324
 c.scale(k,k);c.beginPath()
 const height=upper?-179:139
 c.moveTo(-162,height);c.lineTo(-162,0)
 for(let j=0;j<=20;j++){
   const x=-162+324*j/20,y=tears[which][j]
   c.lineTo(x,y);if(j<20)c.lineTo(x+3,y-2.11*cos(j*4))
 }
 c.lineTo(162,height);c.closePath()
 c.shadowColor='#050a0ad1';c.shadowOffsetY=4;c.shadowBlur=11
 c.fillStyle='#e4c98f';c.fill();c.shadowBlur=c.shadowOffsetY=0;c.clip()
 const pale=c.createLinearGradient(0,-136,122,68)
 pale.addColorStop(0,'#e0d0a4');pale.addColorStop(.51,'#f2dfb5');pale.addColorStop(1,'#d4b67d')
 c.fillStyle=pale;c.fillRect(-165,-186,330,338)
 let r=rng(1306*which+Number(upper)+1)
 for(let i=0;i<1060;i++){
   c.fillStyle=i%2?'#3c331715':'#fff9dc2d'
   c.fillRect(-167+r()*334,-188+r()*338,.51+r()*3,1.23+r()*2.73)
 }
 c.lineWidth=2.25;c.strokeStyle='#4e472b';c.strokeRect(-148,-163,296,288)
 c.lineWidth=1;c.strokeRect(-143,-158,286,278)
 line(c,-144,-32,144,-32)
 line(c,-144,44,144,44)
 label(c,'路 鐵 昂 洮',0,-124,44)
 label(c,'據 憑 存 寄',0,-70,32,'#543723')
 label(c,'巡 線 班',-58,14,23)
 label(c,'工號十七',69,12,23)
 label(c,'棚　'+[147,162,137][which],-49,84,41)
 c.translate(104,56);c.rotate(-.195)
 c.strokeStyle=red;c.lineWidth=2.41;c.strokeRect(-28,-28,56,56);c.lineWidth=.82;c.strokeRect(-24,-24,48,48)
 label(c,'驗',0,2,36,red)
 c.restore()
}
export function ticketSheet29(node,slot){
 const c=node.getContext('2d'),font=getComputedStyle(node).fontFamily
 c.setTransform(1.5,0,0,1.5,0,0)
 const width=1024,height=668
 const chapter=slot.fold29,active=slot.selected
 const ink2='#e6ebdf'
 c.fillStyle='#152528';c.fillRect(0,0,width,height)
 c.strokeStyle='#c2a16e';c.lineWidth=1.2;c.strokeRect(12,12,width-24,height-24)
 line(c,42,89,width-42,89,1.5,'#c09d6577')
 label(c,'行  李  房',126,51,27,gold,font)
 label(c,'核对寄存票',width/2,51,32,'#fff0ce',font)
 label(c,'洮 昂 线',888,51,23,'#c8c7ad',font)
 const wrong=slot.wrong>0,chosen=slot.solved
 if(!chosen){
   const x=width/2,y=315
   torn(c,0,x,y,375,true,-.035)
   label(c,'警戒单里',210,197,25,ink2,font)
   label(c,'带来的上联',210,236,25,ink2,font)
   line(c,295,266,391,311,2.36,'#ece5c29a')
   label(c,'对准撕口',814,202,26,gold,font)
   label(c,'找到缺的下联',814,242,25,ink2,font)
   for(let i=0;i<3;i++){
     const b=166+i*346,y0=i===active?398:413
     if(active===i){
       c.fillStyle=wrong?'#9e3b2f66':'#ffd17a25';c.fillRect(b-154,363,308,219)
       c.lineWidth=3.6;c.strokeStyle=wrong?'#f4896c':gold;c.strokeRect(b-154,363,308,219)
     }
     torn(c,chapter[i],b,y0,274,false,(i-1)*.047)
     label(c,String(i+1),b,554,31,i===active?gold:ink2,font)
   }
   label(c,wrong?'撕口对不上，看看另一张':'按 1、2、3 选存根　　按 E 拼合',width/2,619,27,wrong?'#ffb195':ink2,font)
 }else{
   torn(c,0,292,369,403,false,0)
   torn(c,0,292,369,403,true,0)
   label(c,'十七号　郑有田',730,212,31,ink2,font)
   label(c,'棚车　147',730,297,58,gold,font)
   label(c,'手套一副，寄在车里。',730,384,30,ink2,font)
   label(c,'沿着西线找过去。',730,442,27,'#b6cac2',font)
   line(c,57,574,968,574,1.55,'#c1a93255')
   label(c,'松开后再按 E，收好寄存票',width/2,615,26,ink2,font)
 }
 node.setAttribute('aria-label',chosen?'郑有田，十七号，棚车一四七':'比较三张存根的撕口，按一二三选择，按 E 拼合')
}
