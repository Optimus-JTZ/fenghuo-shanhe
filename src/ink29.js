import {rng} from './materials.js'
const {min,max,abs,cos,sin,atan2,hypot,PI,round,floor}=Math,TAU=PI*2
const gold='#e7bd76',chalk='#f0eddb',red='#8e3b26',ink='#332b22'
const serif='KaiTi,STKaiti,SimSun,serif'
const seq={
 rubbing29:['八月二十','印书处','按住左键，循箭头来回擦印','墨印三张，分别给接人、领路和报信的。','E　拿起印刷木版'],
 cab29:['八月二十 · 夜','二七号机车','左右移动灯光，照清纸上的三处压痕','一短，一短，一长。老贾留了个记号。','E　从窗下取下交班簿'],
 leftbox29:['八月下旬','寄物抽斗','对照右边的票钳印，找出相同的寄物牌','边上这道小月牙，是范师傅的钳口。','E　翻查售票台下的抽斗'],
 token29:['八月下旬','扳道房','转动寄物牌，使三道缺口与外圈对齐','铜牌背后粘着一张纸，纸上画了个药箱。','E　取下木板上的半枚铜牌'],
 mountain29:['九月上旬','夜校','按住左键，跟着箭头写下这个字','中间高，两边矮。我记住了。','E　拿出留给自己的车票'],
 eraser29:['十月下旬','空教室','按住左键，沿箭头把浮灰拂去','山。那个月牙还在，他是往山里走的。','E　看看黑板上留下了什么'],
 names29:['十一月上旬','救护所','按住左键，照着浅印一笔一笔写','孟二喜。师傅，这一张我自己收着。','E　取出练了一路的那半截铅笔']
}
const shapes={
 山:[[[50,10],[49,81]],[[15,33],[15,84],[84,82]],[[85,31],[83,89]]],
 孟:[[[24,11],[70,10],[49,26]],[[48,23],[49,46],[43,43]],[[9,34],[89,31]],[[20,56],[20,86]],[[20,56],[79,54],[78,85]],[[40,58],[39,84]],[[60,56],[59,84]],[[7,87],[92,85]]],
 二:[[[19,24],[78,22]],[[7,76],[92,73]]],
 喜:[[[11,14],[88,13]],[[50,5],[49,25]],[[19,26],[79,24]],[[24,32],[25,47]],[[25,33],[76,32],[75,46]],[[25,47],[76,46]],[[30,51],[37,61]],[[70,50],[62,61]],[[5,63],[94,61]],[[19,71],[20,94]],[[20,72],[79,70],[78,93]],[[20,91],[78,89]]]
}
function pathFor(k){
 const strokes=[]
 function pen(points,begin=false,lift=true){
    const samples=[]
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[X,Y]=points[i],len=hypot(X-x,Y-y)
      samples.push({x,y,X,Y,ux:(X-x)/len,uy:(Y-y)/len,len,cost:min(121,max(31,len*.633))})
    }
    strokes.push({samples,points,begin,lift})
 }
 if(k==='rubbing29'||k==='eraser29'){
   for(let i=0;i<3;i++){
      const y=233+i*101
      pen(i%2?[[805,y],[220,y]]:[[220,y],[805,y]])
   }
 }else{
   const word=k==='names29'?'孟二喜':'山',n=word.length
   for(let j=0;j<n;j++){
     const size=n===1?2.834:2.074,x=512+(j-.5*(n-1))*239,y=n===1?327:319
     shapes[word[j]].forEach((stroke,i)=>pen(stroke.map(([u,v])=>[x+size*(u-50),y+size*(v-50)]),i===0))
   }
 }
 return strokes
}
function line(c,x,y,X,Y,col,r=1.5){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=col;c.stroke()
}
function label(c,t,x,y,n,col=ink,font=serif,w=803,style='bold '){
 c.fillStyle=col;c.font=style+n+'px '+font
 c.textBaseline='middle';c.textAlign='center';c.fillText(t,x,y,w)
}
function ring(c,x,y,R,fill=null,pen=null,r=1.5){
 c.beginPath();c.arc(x,y,R,0,TAU)
 if(fill){c.fillStyle=fill;c.fill()}
 if(pen){c.lineWidth=r;c.strokeStyle=pen;c.stroke()}
}
function arrow(c,x,y,X,Y,col=red){
 const a=atan2(Y-y,X-x),d=hypot(X-x,Y-y)
 c.save();c.translate(x,y);c.rotate(a)
 line(c,0,0,d,0,col,3.6)
 c.fillStyle=col;c.beginPath();c.moveTo(d+5,0);c.lineTo(d-10,-7.5);c.lineTo(d-10,7.5);c.closePath();c.fill()
 c.restore()
}
const grainCache=new Map()
function paper(c,width,height,seed=1,surface='bill'){
 const key=surface+width+'-'+height+'-'+seed
 if(!grainCache.has(key)){
    const img=document.createElement('canvas'),s=1.5
    img.width=round(s*width);img.height=round(s*height)
    const q=img.getContext('2d'),rand=rng(318144+seed)
    q.scale(s,s)
    const black=surface==='slate',brown=surface==='board',brass=surface==='brass'
    const f=q.createLinearGradient(0,0,width,height)
    const colours=black?['#293530','#37423b','#20302c']:brown?['#654127','#946843','#57391f']:brass?['#754b22','#ce9556','#8a562b']:['#c7ab7b','#f5e4bc','#dac598']
    f.addColorStop(0,colours[0]);f.addColorStop(.53,colours[1]);f.addColorStop(1,colours[2])
    q.fillStyle=f;q.fillRect(0,0,width,height)
    for(let i=0;i<width*height*.091;i++){
      q.fillStyle=i%2?'#36271424':'#ffefbc2a'
      q.fillRect(rand()*width,rand()*height,(brown?35:2.2)*rand()+.581,rand()*.84+.452)
    }
    for(let i=0;i<21;i++){
      const x=rand()*width,y=rand()*height,r=rand()**2*height*.172+1
      const blob=q.createRadialGradient(x,y,1,x,y,r)
      blob.addColorStop(.04,'#492f140f');blob.addColorStop(.91,'#2b201609');blob.addColorStop(1,'#57341a00')
      q.fillStyle=blob;q.fillRect(x-r,y-r,2*r,2*r)
    }
    grainCache.set(key,img)
 }
 c.drawImage(grainCache.get(key),-width*.5,-height*.5,width,height)
}
function bill(c,w,h,seed=0,surface='bill'){
 c.shadowColor='#0306068f';c.shadowBlur=23;c.shadowOffsetY=9
 paper(c,w,h,seed,surface)
 c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0
}
function clipMoon(c,x,y,r,mark=0,shade=ink){
 c.save();c.translate(x,y)
 c.fillStyle=shade;c.strokeStyle=shade
 if(mark===2){c.beginPath();c.rect(-r*.7,-r*.7,r*1.4,r*1.4);c.fill()}
 if(mark===1){ring(c,0,0,r,shade)}
 if(mark===0){
    c.beginPath();c.arc(0,0,r,-1.28,1.28,true);c.bezierCurveTo(-r*.81,r*.69,-r*.82,-r*.691,r*.287,-r*.957);c.fill()
 }
 c.restore()
}
function redStamp(c,x,y,text){
 c.save();c.translate(x,y);c.rotate(-.188)
 c.strokeStyle=red;c.lineWidth=3.2;c.strokeRect(-27,-27,54,54);c.lineWidth=1.1;c.strokeRect(-21,-21,42,42)
 label(c,text,0,0,31,red);c.restore()
}
function base(node,q,content=seq[q.kind],holder='孟 二 喜'){
 const c=node.getContext('2d'),[when,title,ask,solution]=content
 c.setTransform(1.5,0,0,1.5,0,0)
 c.lineCap='round';c.lineJoin='round'
 c.globalAlpha=1
 const font=getComputedStyle(node).fontFamily
 let back=c.createLinearGradient(20,11,949,624)
 back.addColorStop(0,'#1e2c2d');back.addColorStop(.54,'#253231');back.addColorStop(1,'#101e21')
 c.fillStyle=back;c.fillRect(0,0,1024,668)
 c.strokeStyle='#b39868';c.lineWidth=1.24;c.strokeRect(12,12,1000,644)
 line(c,44,87,982,87,'#b4966259')
 label(c,when,168,53,22,gold,font,251)
 label(c,title,512,54,33,'#fff6e3',font)
 label(c,holder,886,53,23,'#efe4c9',font,169)
 label(c,q.solved?solution:ask,512,558,q.solved?29:27,q.solved?gold:chalk,font,893)
 return {c,font}
}
function keyLine(c,font,text){label(c,text,512,611,22,'#d7ceaf',font,906,'500 ')}
function reveal(c,q,board){
 c.save();c.translate(512,321)
 bill(c,672,372,1,board?'board':'bill')
 if(board)paper(c,638,336,1,'slate')
 else{
   c.strokeStyle='#a57c4a';c.lineWidth=1.3;c.strokeRect(-314,-162,628,324)
   for(let j=-1;j<=1;j++){
     const x=201*j
     c.strokeStyle='#94553c';c.lineWidth=1.18;c.strokeRect(x-83,-143,166,286)
     c.strokeRect(x-79,-139,158,278)
     label(c,'票 接 交',x,-107,29,red)
     line(c,x-73,-80,x+73,-80,red,1.67)
     label(c,['西　口','東　口','存　根'][j+1],x,-37,30)
     label(c,'八月二十',x,52,21,ink)
     label(c,'第　'+(j+2)+'　聯',x,93,21)
     clipMoon(c,x,4,17,0,ink)
   }
 }
 if(board){
   label(c,'山',-68,2,253,'#f5edce',serif)
   clipMoon(c,129,9,51,0,'#e9daba')
   line(c,-251,127,261,124,'#e9dabaa0',2.3)
 }
 const part=q.readIndex
 for(let j=0;j<3;j++){
    if(j<part)continue
    const fraction=j===part?q.stroke:0,y=-158+j*102
    c.save();c.beginPath()
    const d=621*fraction
    c.rect(j%2?-311:-311+d,y,622-d,106)
    c.clip()
    c.globalAlpha=board?.94:.98
    paper(c,626,322,3,board?'slate':'bill')
    if(board){
      for(let i=0;i<51;i++)line(c,-283+139*sin(i),y+1.887*i,218+71*cos(i*.34),y+10+1.816*i,'#dbd7b812',5.4)
    }
    c.restore()
 }
 if(q.kind==='rubbing29'&&q.solved)redStamp(c,256,111,'驗')
 c.restore()
}

function ledger(c,q){
 c.save();c.translate(512,328);c.rotate(-.047)
 bill(c,697,338,2,'board')
 for(let s of [-1,1]){
   c.save();c.translate(s*168,0)
   bill(c,325,314,s+1)
   c.strokeStyle='#875e3a';c.lineWidth=1.1;c.strokeRect(-135,-135,268,269)
   for(let j=0;j<6;j++)line(c,-135,108-31*j,133,108-31*j,'#6c493c61',1.18)
   if(s<0){
     label(c,'簿 班 交',0,-96,37)
     label(c,'七 二　 車 機',0,-35,21)
     label(c,'月八年九十二國民',0,5,17,'#76533b')
     label(c,'賈　順',0,58,29,'#553726')
     redStamp(c,93,95,'賈')
   }else{
     label(c,'號　記',0,-96,34)
     for(let j=0;j<3;j++){
       const a=-88+74*j,z=j===2?52:20
       const w=min(1,1.157-abs(q.light-168-a)*.016)
       const visible=q.marked&(1<<j)
       c.globalAlpha=visible?.93:.09+.84*max(0,w)
       line(c,a-z*.5,31,a+z*.5,31,ink,12)
       line(c,a-z*.5,24,a+z*.5,24,'#fffacb',4)
     }
     c.globalAlpha=1
   }
   c.restore()
 }
 for(let j=-3;j<=3;j++){
   line(c,-19,j*39,19,j*39,'#765022',6)
   line(c,-18,j*39-2,18,j*39-2,'#ba985b',2)
 }
 const x=q.light
 const grad=c.createRadialGradient(x,-17,18,x,0,600)
 grad.addColorStop(0,'#ffeaa729');grad.addColorStop(.24,'#46290a3f');grad.addColorStop(1,'#170d08c6')
 c.fillStyle=grad;c.fillRect(-352,-170,703,339)
 if(q.solved)redStamp(c,-244,98,'驗')
 c.restore()
}
function pickToken(c,q,font){
 for(let j=0;j<3;j++){
   const tag=q.fold29[j],active=j===q.selected
   c.save();c.translate(189+222*j,310-(active?18:0));c.rotate((j-1)*.025)
   bill(c,183,276,j+3)
   c.lineWidth=active?4:1.8;c.strokeStyle=active?'#ffca6a':'#7d5732';c.strokeRect(-83,-128,166,256)
   label(c,'牌 物 寄',0,-96,24)
   line(c,-76,-71,76,-71,red)
   label(c,['丙 一 六','丙 一 三','丙 一 九'][tag],0,-38,23)
   clipMoon(c,0,32,31,tag,'#443627')
   label(c,'站　房',0,95,20,red)
   c.restore()
   ring(c,189+222*j,486,19,active?gold:'#343934',active?chalk:'#a59778')
   label(c,String(j+1),189+222*j,487,21,active?'#1d2b2e':gold,font)
 }
 c.save();c.translate(859,315);c.rotate(.074)
 bill(c,152,177,2)
 clipMoon(c,0,-16,33,0,ink)
 label(c,'票　样',0,47,21)
 c.restore()
}
const tickAt=[0,3,5]
function copper(c,q){
 c.save();c.translate(512,316)
 bill(c,622,371,7,'board')
 for(const x of [-291,291])for(const y of [-166,166]){
    ring(c,x,y,8,'#9c8055','#705131')
    line(c,x-4,y-2,x+4,y+2,'#452c1d',1.6)
 }
 ring(c,0,0,163,'#3c291a','#dcb472',3)
 for(let j=0;j<12;j++){
    c.save();c.rotate(j*PI/6)
    const notch=tickAt.includes(j)
    line(c,0,-157,0,notch?-134:-145,notch?'#ffdd90':'#ab804a',notch?12:1.8)
    c.restore()
 }
 c.save();c.rotate(q.angle*PI/6)
 ring(c,0,0,118,'#d9b76f','#6f5529',4)
 c.save();c.beginPath();c.arc(0,0,116,0,TAU);c.clip();paper(c,232,232,0,'brass');c.restore()
 ring(c,0,0,104,null,'#734d22',3)
 for(const notch of tickAt){
    c.save();c.rotate(notch*PI/6);line(c,0,-121,0,-95,'#4b2c1c',13)
    line(c,-4,-115,-4,-96,'#fde09d',2.4);c.restore()
 }
 ring(c,0,-71,7,'#453426','#e3c184',2.7)
 label(c,'丙',0,-18,47,'#59351d')
 label(c,'一 六',0,34,35,'#59351d')
 c.restore()
 for(let i of [-1,1])arrow(c,i*203,0,i*243,0,'#fce0a5')
 if(q.solved){
    c.translate(173,41);c.rotate(-.174);bill(c,157,191,0)
    c.lineWidth=3;c.strokeStyle=ink;c.strokeRect(-51,-29,102,72);c.strokeRect(-23,-46,46,17)
    line(c,-18,6,18,6,red,10);line(c,0,-10,0,22,red,10)
    arrow(c,-34,67,33,67,ink)
 }
 c.restore()
}
function handwriting(c,q){
 const name=q.kind==='names29'
 c.save();c.translate(512,321)
 const w=name?853:594
 bill(c,w,376,4)
 c.lineWidth=1.7;c.strokeStyle='#785336';c.strokeRect(-w*.5+12,-174,w-24,348)
 line(c,-w*.5+18,-131,w*.5-18,-131,'#815b355e',1.536)
 clipMoon(c,-w*.5+51,-151,14,0,'#4d3927')
 label(c,'背　面',0,-153,21,'#6d5434')
 if(name){
    for(const d of [-1,1])line(c,d*119,-122,d*119,122,'#9d6e416b')
 }else{
    const before=c.globalAlpha;c.globalAlpha=.146
    for(const i of [-1,1])line(c,-116,-112*i,116,112*i,red)
    c.globalAlpha=before
 }
 c.restore()
 for(let i=0;i<q.paths.length;i++){
    const stroke=q.paths[i]
    for(let j=0;j<stroke.samples.length;j++){
       const {x,y,X,Y}=stroke.samples[j]
       const done=i<q.readIndex||i===q.readIndex&&j<q.segment
       line(c,x,y,X,Y,'#85684b45',name?6:9)
       let amount=done?1:i===q.readIndex&&j===q.segment?q.stroke:0
       if(amount<=0)continue
       const a=x+(X-x)*amount,b=y+(Y-y)*amount
       line(c,x,y,a,b,'#423e32',name?5.6:9.3)
       line(c,x-1,y+.34,a-1.43,b+.82,'#26291e',name?2.6:4.2)
    }
 }
 if(q.solved)redStamp(c,name?874:726,457,'存')
}
function drawInk(node,q){
 const {c,font}=base(node,q),k=q.kind
 if(k==='cab29')ledger(c,q)
 else if(k==='leftbox29')pickToken(c,q,font)
 else if(k==='token29')copper(c,q)
 else if(k==='rubbing29'||k==='eraser29')reveal(c,q,k==='eraser29')
 else handwriting(c,q)
 if(q.solved){keyLine(c,font,'E　收好，继续走');return}
 if(k==='cab29'){keyLine(c,font,'移动鼠标或按 ←  → 移灯，照住压痕片刻　　'+[1,2,4].filter(x=>q.marked&x).length+' / 3');return}
 if(k==='leftbox29'){keyLine(c,font,q.wrong>0?'钳印不同，再对照一下票样':'按 1、2、3 选牌　　 E　确认');return}
 if(k==='token29'){keyLine(c,font,q.wrong>0?'还差一点，让缺口正对外沿的金线':'←  → 或横移鼠标转动　　 E　合拢');return}
 const now=q.paths[q.readIndex]?.samples[q.segment]
 if(!now)return
 const {x,y,X,Y,ux,uy}=now,a=x+(X-x)*q.stroke,b=y+(Y-y)*q.stroke
 const v=q.kind==='eraser29'?gold:'#9d3f21'
 ring(c,a,b,11,'#fce198',v,2.6)
 const len=max(27,min(58,now.len*.661))
 arrow(c,a+ux*13,b+uy*13,a+ux*len,b+uy*len,v)
 const hint=abs(ux)>abs(uy)?ux>0?'→':'←':uy>0?'↓':'↑'
 const copy=k==='rubbing29'||k==='eraser29'?'道':'笔'
 keyLine(c,font,'也可按方向键　'+hint+'　　　第 '+(q.readIndex+1)+' '+copy+'　/　'+q.paths.length)
}

export function inkInput29(node,task,q,p,sound,held,finish,dt,tap){
 const k=q.kind
 if(!q.open){
    if(!tap)return '<kbd>E</kbd> '+seq[k][4].substring(2).trim()
    if(!q.started){
      Object.assign(q,{started:true,paths:['rubbing29','eraser29','mountain29','names29'].includes(k)?pathFor(k):null,
       marked:0,gleam:0,light:-116,angle:3+q.fold29[0],turnLock:0,readIndex:0,segment:0,stroke:0,inkX:0,inkY:0,axis:0,drag:false,dirty:true})
    }
    q.open=q.writing=true;node.hidden=false;p.post17=true;node.setAttribute('aria-label',seq[k][1])
    sound.play('leaf22',-.114,.463)
    drawInk(node,q)
    return ''
 }
 q.writing=true;p.post17=true
 node.hidden=false
 const x=q.inkX,y=q.inkY
 const a=Number(held('ArrowRight')||held('KeyD'))-Number(held('ArrowLeft')||held('KeyA'))
 const b=Number(held('ArrowDown')||held('KeyS'))-Number(held('ArrowUp')||held('KeyW'))
 q.inkX=q.inkY=0
 if(q.solved){if(tap)finish();return ''}
 const complete=()=>{q.solved=true;q.dirty=true;sound.play('use',.026,.434)}
 if(q.wrong>0){q.wrong=max(0,q.wrong-dt);if(!q.wrong)q.dirty=true}
 if(k==='cab29'){
    const u=q.light
    q.light=max(-309,min(315,q.light+x*.81+dt*a*222));q.dirty=q.dirty||abs(u-q.light)>.0001
    let aligned=false
    for(let i=0;i<3;i++)if(!(q.marked&(1<<i))&&abs(q.light-80-74*i)<28){
       q.gleam+=dt;aligned=true
       if(q.gleam>.136){
          q.marked|=1<<i;q.gleam=0;q.dirty=true
          sound.play('leaf22',.031,.282)
          if(q.marked===7)complete()
       }
    }
    if(!aligned)q.gleam=0
 }else if(k==='leftbox29'){
    const num=held('Digit1')?0:held('Digit2')?1:held('Digit3')?2:-1
    if(num!==-1&&q.selected!==num){q.selected=num;q.wrong=0;q.dirty=true;sound.play('leaf22',.07,.316)}
    if(tap&&q.selected!==-1){
       if(!q.fold29[q.selected])complete()
       else{q.wrong=1.58;q.dirty=true;sound.play('leaf22',.019,.317)}
    }
 }else if(k==='token29'){
    q.axis+=x
    q.turnLock=a?max(0,q.turnLock-dt):0
    if(abs(q.axis)>63||a&&!q.turnLock){
       const off=abs(q.axis)>63?Math.sign(q.axis):a
       q.angle=(q.angle+12+off)%12
       q.dirty=true;q.wrong=q.axis=0;q.turnLock=.261
       sound.play('use',.01,.191)
    }
    if(tap){
       if(q.angle===0)complete()
       else{q.wrong=1.43;q.dirty=true;sound.play('leaf22',.072,.293)}
    }
 }else{
    const v=q.paths[q.readIndex].samples[q.segment]
    q.turnLock=max(0,q.turnLock-dt)
    if(!q.turnLock&&(a||b||q.drag)){
       const dx=(q.drag?x:0)+dt*231*a,dy=(q.drag?y:0)+dt*231*b
       const f=(dx*v.ux+dy*v.uy)/max(1,hypot(dx,dy))
       if(f>.654){
          const advance=(dx*v.ux+dy*v.uy)/v.cost
          q.stroke=min(1,q.stroke+max(0,advance))
          q.dirty=true
          if(q.stroke>=1){
             q.segment++;q.stroke=0;q.turnLock=.086
             if(q.segment===q.paths[q.readIndex].samples.length){
                q.segment=0;q.readIndex++;q.turnLock=.133
                if(q.readIndex===q.paths.length)complete()
                else if(k!=='names29'||q.paths[q.readIndex].begin)sound.play('leaf22',.121,.184)
             }
          }
       }
    }
 }
 if(q.dirty){drawInk(node,q);q.dirty=false}
 return ''
}

export {base,keyLine,line,label,ring,arrow,paper,bill,redStamp}
