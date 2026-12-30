import {base,keyLine,line,label,ring,arrow,paper,bill,redStamp} from './ink29.js'
const {sin,cos,max,min,PI,round}=Math
const paperInk='#342b1e',mark='#8b3e25',gold='#edc784',hemp='#f6ebd2'
const scenes={
 tie29:['十一月六日','两截红布','罗师傅说，去程的粮单夹在左把。','左边夹粮单。右把先给回程的人留着。','接过两截红布'],
 return29:['一月十日','右手边','最后一张医院回条，留在哪根车把上？','那只手伸得很慢。罗师傅总算把回条拿稳了。','看看红布里夹着的纸条'],
 roster29:['十一月下旬','转送簿','比对姓氏和籍贯，找出小战士的同乡。','朱家沟。朱大哥已经送到了后方医院。','翻开交接簿'],
 cloth29:['一月六日','拆洗房','找出有缺角、补过蓝线的那一卷。','斜着的蓝针脚。他说这次轮到他帮朱大哥补了。','翻看三床被角'],
 weigh29:['十一月底','过秤处','配齐三车粮。第三辆刚修过，别让它超重。','粮单合上了。师傅拿指节挨个敲了敲车圈。','过秤分粮']
}
const strings=[
 ['朱桂林','朱家溝','十一月廿日','轉後方醫院'],
 ['朱永年','大王莊','十一月廿日','留站觀察'],
 ['周明生','朱家溝','十一月十九','已歸隊']
]
function tab(c,x,y,active,text,font){
 ring(c,x,y,18,active?gold:'#1b2525',active?hemp:'#897653')
 label(c,text,x,y+1,20,active?'#262a25':hemp,font)
}
function cord(c,x,y,v){
 c.save();c.translate(x,y);c.rotate(v)
 const color='#a92922'
 for(let k=0;k<2;k++){
    c.beginPath();c.moveTo(-8,0)
    c.quadraticCurveTo(k?2:13,32,k?-30:21,80)
    c.quadraticCurveTo(k?-57:17,91,k?-47:43,127)
    c.lineTo(k?-6:72,k?109:112)
    c.lineTo(k?-11:54,86);c.quadraticCurveTo(k?63:17,48,19,-2);c.closePath()
    c.fillStyle=k?color:'#802824';c.fill()
 }
 for(let k=-4;k<=4;k++)line(c,-47,k*6+3,41,k*6-6,k%2?'#9f2a20':'#bd4330',12)
 ring(c,4,14,17,'#873329','#ce5d40',3)
 c.restore()
}
function cloth(c,x,kind){
 c.save();c.translate(x,269)
 const col=['#404e55','#5f5c48','#8c6c56'][kind]
 c.fillStyle=col;c.beginPath()
 c.moveTo(-93,-102);c.lineTo(93,-102);c.lineTo(93,kind===1?102:48)
 if(kind!==1){c.lineTo(73,57);c.lineTo(45,63);c.lineTo(46,91);c.lineTo(22,102)}
 c.lineTo(-93,102);c.closePath();c.fill()
 c.save();c.clip()
 for(let i=-7;i<=7;i++){
   line(c,i*14,-123,i*14+3,123,'#b1a78731',2)
   line(c,-123,i*15,123,i*15+2,'#dfcab333')
 }
 c.restore()
 for(let i=0;i<14;i++){
    const y=31+sin(i*.621)*16
    line(c,-71+i*11,y,11*i-66,28+sin((i+.5)*.621)*16,kind===2?'#caa56d':'#5fa3d2',4.5)
 }
 c.fillStyle='#e6d0a3';c.fillRect(-68,-78,52,59)
 label(c,kind===2?'周':'朱',-42,-48,31)
 c.restore()
}
function roster(c,q,font){
 c.save();c.translate(512,321);bill(c,837,364,17)
 if(q.kind==='roster29'){
    label(c,'冊　送　轉',0,-131,38)
    label(c,'姓　名',-243,-74,20,mark)
    label(c,'原　籍',-91,-74,20,mark)
    label(c,'到 站 日 期',101,-74,20,mark)
    label(c,'去　向',276,-74,20,mark)
    for(let j=0;j<3;j++){
       const y=-12+j*69,v=strings[q.fold29[j]]
       if(q.selected===j){c.fillStyle='#93744f35';c.fillRect(-389,y-32,778,64)}
       line(c,-386,y-34,386,y-34,'#aa8156',1.2)
       ;[-243,-91,101,276].forEach((x,i)=>label(c,v[i],x,y,25,paperInk,undefined,i===2?164:147))
       tab(c,-351,y,q.selected===j,j+1,font)
    }
    line(c,-386,158,386,158,'#aa8156')
 }else{
    c.restore()
    for(let j=0;j<3;j++){
      const x=264+j*249
      cloth(c,x,q.fold29[j])
      label(c,'第 '+(j+1)+' 捆',x,414,22)
      tab(c,x,465,q.selected===j,j+1,font)
    }
    c.save()
 }
 c.restore()
 if(q.solved)redStamp(c,895,165,'驗')
}

function ribbons(c,q,font){
 const early=q.kind==='tie29'
 for(let j=0;j<2;j++){
    const x=312+409*j
    c.save();c.translate(x,288);c.rotate(j?-.106:.106)
    c.save()
    c.fillStyle='#725034';c.beginPath();c.roundRect(-37,-142,74,334,33);c.clip()
    paper(c,74,426,29,'board')
    for(let i=-3;i<=3;i++)line(c,i*9-4,-137,i*9+11,184,i%2?'#c794495e':'#64402533',4.7)
    c.restore()
    for(let i=0;i<12;i++)line(c,-33,59+i*8,33,69+i*8,i%3?'#9f7e54':'#c49f6b',7.2)
    const tag=!early||q.solved&&j===0
    if(tag){
      c.save();c.translate(0,-57);c.rotate(j?.084:-.118);bill(c,126,194,51+j)
      label(c,j?'回　條':'糧　單',0,-46,23,mark)
      line(c,-48,-24,48,-24,'#97683b')
      for(let i=0;i<4;i++)line(c,-41,7*i-9,37-i*6,7*i-9,'#52321880',1.4)
      c.restore()
    }
    if(!q.solved||early||!j)cord(c,0,-8,j?.264:-.146)
    c.restore()
    const active=q.selected===j
    const X=j?811:220
    label(c,j?'右把':'左把',X,204,29,active?gold:hemp)
    tab(c,X,256,active,j+1,font)
 }
 if(!q.solved&&early||q.solved&&!early){
    c.save();c.translate(514,315);c.rotate(-.086);bill(c,168,232,21)
    label(c,early?'糧　單':'回　條',0,-68,33,mark)
    line(c,-69,-33,69,-33,mark)
    label(c,early?'十一月六日':'一月十日',0,-2,20)
    label(c,early?'小　川':'已　收',0,44,28)
    c.restore()
 }
}
const requirements=[55,45,30],weights=[30,25,20,20,20,15]
function scale(c,q,font){
 c.save();c.translate(512,315);bill(c,841,372,19)
 for(let i=0;i<3;i++){
   const x=269*(i-1),active=q.selected===i
   c.strokeStyle=active?'#843822':'#8e6d4b'
   c.lineWidth=active?3:1.36;c.strokeRect(x-120,-167,240,215)
   label(c,['一車','二車','三車　補輪'][i],x,-134,25,i===2?mark:paperInk)
   const num=q.loads[i],limit=requirements[i]
   label(c,num+' / '+limit+'　斤',x,-81,25,active?mark:paperInk,font,207)
   for(let j=0;j<q.stack.length;j++)if(q.stack[j]===i){
     const index=q.stack.slice(0,j).filter(a=>a===i).length
     const u=x+(index-1)*67
     c.fillStyle='#977542';c.fillRect(u-30,-49,62,53)
     label(c,weights[j],u,-21,22,'#f5ead1',font)
   }
   tab(c,x,19,active,i+1,font)
 }
 c.strokeStyle='#8c694a';c.lineWidth=1.18;c.strokeRect(-388,68,776,93)
 label(c,'待裝',-327,114,25)
 for(let i=0;i<weights.length;i++){
    const x=-203+101*i,y=115
    if(q.stack.length===i){
      c.fillStyle='#88613c';c.fillRect(x-45,y-28,91,57)
    }
    label(c,weights[i]+'斤',x,y,21,i<q.stack.length?'#78664972':q.stack.length===i?'#fff6e4':paperInk,font,83)
    if(i<q.stack.length)line(c,x-36,y+8,x+31,y-8,mark)
 }
 if(q.solved)redStamp(c,341,88,'清')
 c.restore()
}
function redraw(node,q){
 const {c,font}=base(node,q,scenes[q.kind],'程 小 川')
 const pair=q.kind==='tie29'||q.kind==='return29'
 if(pair)ribbons(c,q,font)
 else if(q.kind==='weigh29')scale(c,q,font)
 else roster(c,q,font)
 keyLine(c,font,q.solved?'E　收好，继续走':q.wrong>0?q.hint:q.kind==='weigh29'?'按 1、2、3 给高亮粮袋分车　　R　退一袋　　装好后按 E 确认':pair?'1　左把　　 2　右把　　 E　确定':'按 1、2、3 选择　　 E　确定')
}
export function shiftBill29(node,q,next,p,sound,held,dt,tap,finish){
 const k=q.kind,weight=k==='weigh29',pair=k==='tie29'||k==='return29'
 if(!q.open){
   if(!tap)return '<kbd>E</kbd> '+scenes[k][4]
   q.writing=q.open=true
   if(!q.stack){q.stack=[];q.loads=[0,0,0]}
   q.key29=-1;q.dirty=true
   node.setAttribute('aria-label',scenes[k][1]);sound.play('leaf22',-.02,.397)
 }else if(tap){
   if(q.solved){finish();return ''}
   if(weight||q.selected!==-1){
     q.solved=weight?q.stack.length===6:pair?q.selected===Number(k==='return29'):q.fold29[q.selected]===0
     q.dirty=true
     if(q.solved)sound.play('use',.127,.44)
     else{
       q.hint=weight?'秤盘上还有粮袋。按 R 可以逐袋卸回。':k==='tie29'?'右把还得留着接人。':k==='return29'?'左把上夹的都是粮单。':k==='roster29'?'再看看籍贯。要找姓朱、家在朱家沟的。':'看看缺角，再对照蓝线。'
       q.wrong=2.17
     }
   }
 }
 node.hidden=false;p.post17=true
 if(q.wrong>0){q.wrong=max(0,q.wrong-dt);if(!q.wrong)q.dirty=true}
 const digit=held('Digit1')?0:held('Digit2')?1:held('Digit3')?2:held('KeyR')?3:-1
 if(!q.solved&&digit>=0&&q.key29!==digit){
   q.dirty=true;q.wrong=0
   if(weight){
     if(digit===3){
        if(q.stack.length){
          const j=q.stack.pop()
          q.loads[j]-=weights[q.stack.length]
          q.selected=j;sound.play('leaf22',.08,.33)
        }
     }else if(q.stack.length<6){
        q.selected=digit
        const amount=weights[q.stack.length]
        if(q.loads[digit]+amount<=requirements[digit]){
           q.stack.push(digit);q.loads[digit]+=amount;sound.play('grabClip',.06,.298)
           if(q.stack.length===6){q.hint='三车都齐了，按 E 盖章。';q.wrong=3.23}
        }else{
           q.hint='超过这一车的分量了。换一辆，或按 R 退回上一袋。'
           q.wrong=2.41
        }
     }
   }else if(digit<(pair?2:3)){
      q.selected=digit;sound.play('leaf22',.02,.39)
   }
 }
 q.key29=digit
 if(q.dirty){redraw(node,q);q.dirty=false}
 return ''
}
