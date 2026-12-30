import {base,keyLine,label,ring,line,bill,redStamp,arrow} from './ink29.js'
import {rng} from './materials.js'
const {sin,cos,PI,min,max,abs,round,exp,hypot,sign}=Math
const ink='#423021',faint='#6c543ad9',red='#943226',teal='#324c4b',cream='#f2dda5',bronze='#9c6c37'
const clamp=(v,a,b)=>max(a,min(b,v))
const cues={
 mapFold31:['八月 · 罗店','小马的油布图','从南宅沿铅笔线描到渡口','渡口旁边，小马已经画了个圈。','展开油布地图','陆 有 根'],
 breakMap31:['八月廿五 · 河浜','线断在什么地方','沿旧线从东浜查到河边，停在断口','我把断线的地方，记在小马画的圈旁边。','接起旧图上的电话线','陆 有 根'],
 wardKey31:['罗店 · 仁和药铺','丁香屉上的铜环','掌柜说，第二把开正门。认好再取。','第三格有股丁香味，钥匙上也有。','从丁香药屉取下钥匙','陆 有 根'],
 returnKey31:['罗店 · 交班','还给仁和','转动钥匙，让齿口落在门板上的旧印里','钥匙还在老地方。下回进门，您自己开。','放下铜钥匙','陆 有 根'],
 bell31:['长沙 · 井沿','铜铃里有水','往两边轻轻晃，甩出铃里的积水','第一声没响。第二声，巷子里有人应了。','接过湿透的铜铃','易 秋 生'],
 warm31:['长沙 · 值夜','湿透的名字条','把纸移到火盆边，烘干三处水渍','纸上留下了手印。人名，一个也没丢。','摊开值夜条','易 秋 生'],
 silence31:['长沙 · 天明','让他们多睡一会儿','扶住摆动的铃舌，等它平稳再交还','何师傅接了过去。铃没响。','轻轻握住铃舌','易 秋 生']
}
export const studies31=Object.fromEntries(Object.entries(cues).map(([k,a])=>[k,a[1]]))
function path(c,arr,color,w=2,closed=false){
 c.beginPath()
 for(let i=0;i<arr.length;i++){
   const [x,y]=arr[i]
   if(!i)c.moveTo(x,y)
   else c.lineTo(x,y)
 }
 if(closed)c.closePath()
 if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function leaf(c,x,y,w,h,r=0,seed=184){
 c.save();c.translate(x,y);c.rotate(r);bill(c,w,h,seed)
 c.strokeStyle='#6b4b324e';c.lineWidth=.85;c.strokeRect(-w*.5+13,-h*.5+13,w-26,h-26)
 c.restore()
}
function brass(c,x,y,l){
 const g=c.createLinearGradient(x,y,x+l,y+l*.14)
 for(const [v,col]of [[0,'#704524'],[.18,'#c59951'],[.36,'#fae2a2'],[.53,'#b7833b'],[.79,'#735528'],[1,'#e4be73']])g.addColorStop(v,col)
 return g
}
const routes=[
 [[-281,126],[-195,126],[-195,74],[-109,74],[-109,114],[1,114],[1,19]],
 [[273,-127],[273,-68],[187,-68],[187,-107],[76,-107],[76,-12],[38,-12]]
]
function chart(c,q,font){
 c.save();c.translate(512,310)
 leaf(c,0,0,821,379,-.008)
 const rand=rng(4127)
 for(let j=-3;j<4;j++){
    const x=j*106
    line(c,x,-174,x,174,'#623a1d1a',1)
    line(c,x+.98,-174,x+.98,174,'#fff5b83e',1)
 }
 for(let j=-2;j<3;j++)line(c,-395,j*67,395,j*67,'#714b2526',1)
 const bank=[]
 for(let i=0;i<75;i++){
   const f=(i-37)*10.54
   bank.push([f,14*sin(f*.017)-15*sin(f*.006)+rand()*3])
 }
 for(let j of [-1,1])path(c,bank.map(([x,y])=>[x,y+j*19]),'#234f52a3',2.4)
 for(let i=0;i<3;i++)path(c,bank.map(([x,y])=>[x,y+8*(i-1)]),'#3b66655c',7.5)
 for(let j=0;j<165;j++){
   let x=rand()*647-321,y=(rand()-.5)*304
   if(abs(y)<42||routes.flat().some(([a,b])=>abs(x-a)<37&&abs(y-b)<21))continue
   c.save();c.translate(x,y);c.rotate(.15*sin(.013*x))
   c.fillStyle=j%3?'#734f303f':'#43341b57'
   c.fillRect(-6,-3,9+rand()*16,5+rand()*9);c.restore()
 }
 label(c,'南 宅',-318,129,21,ink);label(c,'渡 口',-51,45,23,ink)
 label(c,'東 浜',277,-149,22,ink);label(c,'河 西',-207,-92,26,ink)
 label(c,'小馬手記',-279,-136,22,faint)
 arrow(c,347,-58,347,-113,ink);label(c,'北',347,-129,19)
 ring(c,1,19,21,null,red,2.8)
 const nodes=routes[q.kind==='mapFold31'?0:1]
 c.setLineDash([6,7]);path(c,nodes,'#554430a5',2.6);c.setLineDash([])
 if(q.kind==='breakMap31'){
    path(c,routes[0],red,3)
    for(const t of [-1,1])line(c,38-8,-12-t*8,38+8,-12+t*8,red,2.2)
 }
 const j=q.section
 if(j>0)path(c,nodes.slice(0,1+j),red,4.5)
 for(const [i,[x,y]] of nodes.entries())ring(c,x,y,i===0?6:3,i<=j?red:cream,ink,1.2)
 if(!q.solved){
   const [x,y]=nodes[j],[X,Y]=nodes[j+1]
   const a=x+q.segment31*(X-x),b=y+q.segment31*(Y-y)
   line(c,x,y,a,b,red,4.4)
   const d=hypot(X-x,Y-y),ux=(X-x)/d,uy=(Y-y)/d
   ring(c,a,b,10,red,cream,2.2);ring(c,X,Y,8,null,red,1.7)
   if(hypot(X-a,Y-b)>32)arrow(c,a+ux*12,b+uy*12,X-ux*11,Y-uy*11,ink)
   const dir=abs(ux)>.9?ux>0?'向右　→':'向左　←':uy>0?'向下　↓':'向上　↑'
   label(c,dir,290,133,23,red,font)
 }else redStamp(c,301,121,q.kind==='mapFold31'?'渡':'斷')
 c.restore()
 keyLine(c,font,q.solved?'E　收好油布图':'按住鼠标左键顺着线走　　或用方向键分段描画')
}
function key(c,i,x,y,r,outline=false){
 c.save();c.translate(x,y);c.rotate(r)
 const len=[117,156,96][i],w=brass(c,-27,0,61)
 const tone=outline?'#45311b88':w,edge=outline?'#433728a4':'#604220'
 const teeth=[[16,0,26,13],[29,18,7,25],[9,22,7,6]][i]
 if(!outline){c.shadowColor='#21090059';c.shadowBlur=9;c.shadowOffsetY=5}
 ring(c,0,0,27,null,edge,13);ring(c,0,0,27,null,tone,10)
 for(let j=0;j<9;j++){const a=j*PI*2/9;ring(c,26*cos(a),26*sin(a),2.9,tone,edge,.6)}
 const a=[[-8,24],[-8,len+5],[8,len+5],[8,len]]
 for(let j=0;j<4;j++){
    const v=len-j*11
    a.push([8+teeth[j],v],[8+teeth[j],v-10],[8,v-10])
 }
 a.push([8,24])
 path(c,a,tone,0,true);path(c,a,edge,1.4,true)
 if(!outline){
   c.shadowColor='transparent';line(c,-4,30,-4,len-2,'#fae0a1a6',2)
   for(let h of [42,48,59])line(c,-11,h,10,h,edge,3.1)
   if(i===1){
     for(let j=-2;j<=2;j++)line(c,-20,-31+j*3,19,-28+j*2,'#933724',3.1)
     path(c,[[13,-28],[36,-2],[52,34],[51,54]],red,5)
     path(c,[[15,-29],[43,-13],[57,5]],'#c26337',3.6)
   }
 }
 c.restore()
}
function keys(c,q,font){
 c.save();c.translate(512,313)
 if(q.kind==='wardKey31'){
    for(let i=0;i<3;i++){
      const x=(i-1)*242,y=q.selected===i?-83:-103
      leaf(c,x,0,212,361,.011*(i-1),103+i)
      if(q.selected===i){c.strokeStyle=q.wrong?red:'#f4ce74';c.lineWidth=5;c.strokeRect(x-103,-178,206,356)}
      ring(c,x,y-27,7,'#655430');key(c,i,x,y,.088*sin(i*4))
      label(c,['壹','貳','參'][i],x,125,31,ink)
    }
    label(c,'丁',-415,-56,28,cream)
    label(c,'香',-415,-14,28,cream)
    keyLineAt(c,q.solved?'E　把钥匙收进口袋':q.wrong?'这把留给后门。数一数，从左边起。':'1、2、3　拿起钥匙　　E　确认',font)
 }else{
    leaf(c,0,0,718,367,-.013,47)
    label(c,'仁 和 藥 鋪',-198,-111,31)
    label(c,'正　門',-196,-54,26,red)
    label(c,'交接簿末頁',-196,108,21,ink)
    line(c,-71,-142,-71,143,'#80573571',1.4)
    key(c,1,123,-1,PI*.5,true)
    ring(c,123,-1,115,null,'#68441d5a',1)
    key(c,1,123,-1,PI*.5+q.angle*PI/6)
    if(q.solved)redStamp(c,-205,38,'收')
    keyLineAt(c,q.solved?'E　松手，向老街告别':q.wrong?'看清朝左的旧钥匙印。':'左右方向键或移动鼠标　旋转　　E　放下',font)
 }
 c.restore()
}
function keyLineAt(c,text,font){label(c,text,0,298,22,'#dac8aa',font,886,'500 ')}
function brazier(c,q,font){
 c.save();c.translate(512,282)
 const ember=c.createRadialGradient(0,141,13,0,141,192)
 ember.addColorStop(0,'#f89236');ember.addColorStop(.39,'#cc42228a');ember.addColorStop(1,'#c5451500')
 c.fillStyle=ember;c.fillRect(-205,-23,410,324)
 path(c,[[-166,147],[166,147],[122,206],[-122,206]],'#39261c',0,true)
 for(let j=0;j<17;j++){
   const x=(j-8)*18,h=144+5*sin(j*3.412)
   ring(c,x,h,11,j%2?'#983b1e':'#e96429','#40241a',1)
   ring(c,x,h,7,'#f79f44')
 }
 line(c,-169,157,169,157,'#a16e46',9.7);line(c,-164,163,164,163,'#251d15',3)
 c.translate(q.shift,0)
 leaf(c,0,-18,532,237,-.019,44);label(c,'守 夜 登 記',0,-101,25,ink)
 for(let j=0;j<3;j++){
   const x=(j-1)*167
   line(c,x-75,-62,x+75,-62,'#60423679',1.6)
   label(c,['上半夜','三更','後半夜'][j],x,-39,21,ink)
   label(c,['抬架','添水','守燈'][j],x,23,28,ink)
   const dry=q.heat[j]
   if(dry<1){
      c.globalAlpha=.96-.834*dry
      for(let i=0;i<23;i++)ring(c,x+34*cos(i*2.4),26+22*sin(i*2.68),23,'#5043303c')
      c.globalAlpha=1
   }
   line(c,x-54,76,x+54,76,'#967851',3)
   if(dry)line(c,x-54,76,x-54+108*dry,76,red,4)
   if(dry>=1)ring(c,x+47,48,7,red)
 }
 c.restore()
 keyLine(c,font,q.solved?'E　把干纸对折起来':'左右移动名字条　　水渍对准火盆，等红线走满')
}
function bell(c,q,font){
 const hush=q.kind==='silence31'
 c.save();c.translate(512,153)
 const track=148
 line(c,-234,332,234,332,'#a88b56',2)
 for(let s of [-1,1])line(c,s*track,321,s*track,343,'#deb576',3)
 ring(c,205*q.swing,332,7,cream)
 const angle=q.swing*.46
 c.rotate(angle)
 ring(c,0,0,31,null,'#5e3522',16);ring(c,0,0,31,null,brass(c,-43,0,83),11)
 for(let i=-2;i<3;i++)line(c,-23,-31+i*4,23,-29+4*i,red,4)
 path(c,[[-114,196],[114,196],[132,211],[-132,211]],'#392017',0,true)
 line(c,0,112,-82*sin(angle*2),237,bronze,9)
 ring(c,-82*sin(angle*2),235,21,brass(c,-26,213,57),ink,2)
 c.beginPath();c.moveTo(-117,212);c.bezierCurveTo(-42,159,-106,32,0,28)
 c.bezierCurveTo(106,32,42,159,117,212);c.closePath()
 c.fillStyle=brass(c,-113,71,236);c.fill();c.strokeStyle='#604523';c.lineWidth=2;c.stroke()
 for(const [y,a]of [[107,70],[117,71],[184,92],[196,102],[209,125]])line(c,-a,y,a,y,brass(c,-a,y,a*2),7)
 label(c,'學',0,151,39,ink)
 c.restore()
 if(!q.solved&&!hush){
    const x=q.next*278
    arrow(c,x,277,x+q.next*85,277,cream)
    label(c,q.next===1?'向右':'向左',x+33*q.next,330,20,cream,font)
    for(let j=0;j<2;j++)ring(c,173+j*26,476,7,j<q.shakes?cream:null,cream,2)
 }else if(!q.solved)line(c,500,484,500+24*q.still,484,cream,7)
 keyLine(c,font,q.solved?(hush?'E　轻轻交还':'E　收好铜铃'):hush?'按住鼠标左键或空格，扶稳铃舌':'按提示左右晃动鼠标　　也可用方向键')
}
function render(node,q){
 const page=cues[q.kind]
 const {c,font}=base(node,q,page,page[5])
 if(q.kind==='bell31'||q.kind==='silence31')bell(c,q,font)
 else if(q.kind==='wardKey31'||q.kind==='returnKey31')keys(c,q,font)
 else if(q.kind==='warm31')brazier(c,q,font)
 else chart(c,q,font)
}
export function useStudy31(node,task,q,p,sound,held,finish,dt,tap){
 const k=q.kind
 if(!q.open){
   if(!tap)return '<kbd>E</kbd> '+cues[k][4]
   if(!q.started)Object.assign(q,{started:true,section:0,segment31:0,turnLock:0,shift:0,heat:[0,0,0],angle:2+q.fold29[0],swing:0,tempo:0,shakes:0,still:0,next:1,axis:0})
   Object.assign(q,{open:true,writing:true,inkX:0,inkY:0,drag:false})
   node.hidden=false;p.post17=true;node.setAttribute('aria-label',cues[k][1])
   render(node,q);sound.play('leaf22',-.052,.33)
   return ''
 }
 node.hidden=false;p.post17=true
 if(q.solved){if(tap)finish();return ''}
 const x=clamp(q.inkX,-155,155),y=clamp(q.inkY,-155,155)
 q.inkX=q.inkY=0
 const a=+!!(held('ArrowRight')||held('KeyD'))-!!(held('ArrowLeft')||held('KeyA'))
 const b=+!!(held('ArrowDown')||held('KeyS'))-!!(held('ArrowUp')||held('KeyW'))
 const done=()=>{q.solved=true;sound.play('use',.01,.46)}
 const was=q.wrong
 q.wrong=max(0,q.wrong-dt)
 let dirty=!!was&&!q.wrong
 q.turnLock=max(0,q.turnLock-dt)
 if(k==='bell31'||k==='silence31'){
   q.tempo+=dt
   if(k==='silence31'){
     const quiet=held('Space')||q.drag
     q.still=clamp(q.still+(quiet?.77:-.381)*dt,0,1)
     q.swing=.83*sin(q.tempo*5.2+.26)*(1-q.still)
     if(q.still>=1)done()
   }else{
     q.swing=clamp(q.swing*exp(-dt*.81)+dt*a*3.54+.008*x,-1,1)
     if(q.next*q.swing>.736){
       q.shakes++
       sound.play(q.shakes===1?'leaf22':'bell22',.06,q.shakes===1?.241:.563)
       q.next=-1
       if(q.shakes>=2){done();q.swing=0}
     }
   }
   dirty=true
 }else if(k==='warm31'){
   q.shift=clamp(q.shift+dt*289*a+x*.817,-187,187)
   for(let i=0;i<3;i++){
     const gap=abs(q.shift+167*(i-1))
     q.heat[i]=min(1,q.heat[i]+max(0,1-gap/81)*dt*1.231)
   }
   if(q.heat.every(v=>v>=1))done()
   dirty=true
 }else if(k==='wardKey31'){
    const i=held('Digit1')?0:held('Digit2')?1:held('Digit3')?2:-1
    if(i!==-1&&q.selected!==i){q.selected=i;q.wrong=0;dirty=true;sound.play('use',.08,.238)}
    if(tap){if(q.selected===1)done();else q.wrong=1.77;dirty=true}
 }else if(k==='returnKey31'){
    q.axis+=x
    if(abs(q.axis)>57||a&&!q.turnLock){
      q.angle=(q.angle+12+(abs(q.axis)>57?sign(q.axis):a))%12
      q.turnLock=.194;q.axis=q.wrong=0;dirty=true
    }
    if(tap){if(!q.angle)done();else q.wrong=1.8;dirty=true}
 }else if(!q.turnLock){
    const p=routes[k==='mapFold31'?0:1],v=p[q.section],w=p[q.section+1]
    const dx=w[0]-v[0],dy=w[1]-v[1],d=hypot(dx,dy)
    const delta=(dx*(dt*a*191+(q.drag?x:0))+dy*(dt*b*191+(q.drag?y:0)))/(d*d)
    if(delta>.0001){
      q.segment31=min(1,q.segment31+delta);dirty=true
      if(q.segment31>=1){
        q.segment31=0;q.section++;q.turnLock=.131
        if(q.section===p.length-1)done()
        else sound.play('leaf22',-.09,.16)
      }
    }
 }
 if(dirty)render(node,q)
 return ''
}
