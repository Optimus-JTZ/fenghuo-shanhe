import {base,bill,keyLine,label,line,ring,redStamp,arrow} from './ink29.js'
import {stock24} from './drop24.js'
const {max,min,abs,cos,sin,PI}=Math
const ink='#3d2a1e',red='#883721',indigo='#2d4650',gold='#e7c681',milk='#e5d4ad'
const clamp=(t,a,b)=>min(b,max(a,t))
const pages={
 shoes32:['山脚 · 补鞋铺','借来的鞋','小魏的鞋，认准鞋帮上那一圈歪针脚。','两只都是他的。鞋带还欠一条。','把鞋摆成一双'],
 beds32:['七月 · 救护院','何师傅的空床图','先向左，再向上。把空床图折成四方。','我忘了给自己画个地方。他说，跟我挤挤。','接过课表背面的床位图'],
 tags32:['接济场 · 收件房','第三个篓子','照着两张存根，找出小魏替你带回的那一包。','','翻开收件簿']
}
export const hengNames32=Object.fromEntries(Object.entries(pages).map(([k,v])=>[k,v[1]]))
function ticket(c,x,y,w,h,r=0,seed=617){
 c.save();c.translate(x,y);c.rotate(r);bill(c,w,h,seed);c.restore()
}
function mattress(c,x,y,taken){
 c.strokeStyle=taken?ink:indigo;c.lineWidth=1.35
 c.strokeRect(x-17,y-29,34,58)
 c.strokeRect(x-14,y-26,28,12)
 if(taken){
   c.fillStyle='#5b635248';c.fillRect(x-14,y-11,28,36)
   for(let j=0;j<5;j++)line(c,x-13,y+1+j*5,x+11,y-8+j*5,'#3e382c80',1.3)
 }else ring(c,x,y+6,7,null,red,1.7)
}
function plan(c,q,font){
 const uv=q.progress32,stage=q.stage32
 const x=511,y=310,W=568,H=346
 c.save();c.translate(x,y)
 ticket(c,0,0,W,H,-.015,217)
 const notes=['西廊','東廊','前院','後院']
 for(let i=0;i<4;i++){
   const a=(i%2===0?-1:1)*142,b=i<2?-86.5:86.5
   c.strokeStyle='#462b1e82';c.lineWidth=1.6;c.strokeRect(a-125,b-68,250,136)
   label(c,notes[i],a,b-42,19,ink)
   for(let j=0;j<4;j++)mattress(c,a+(j-1.5)*53,b+12,(i*4+j)%4!==2&&i+j!==2)
   line(c,a-64,b+55,a+64,b+55,'#6847376e',1.3)
 }
 const fold=(amount,lift,right,w,h)=>{
    const f=cos(amount*PI)
    const height=sin(amount*PI)
    c.save()
    c.fillStyle='#162021';c.fillRect(right?0:-w,right?-h/2:0,w+6,h+7)
    c.scale(right?f:1,right?1:f)
    if(abs(f)>.001){
       c.translate(right?w*.5:-.5*w,right?0:h*.5)
       c.fillStyle='#00000051'
       c.fillRect(-w/2+5+height*17,-h/2+7+height*18,w,h)
       if(f<0)c.scale(right?-1:1,right?1:-1)
       bill(c,w,h,right?611:335)
       const light=c.createLinearGradient(-w*.5,-h*.5,right?w*.5:-w*.5,right?-h*.5:h*.5)
       light.addColorStop(0,'#33210c40');light.addColorStop(.35,'#9251200b');light.addColorStop(1,'#f6de9b41')
       c.fillStyle=light;c.fillRect(-w*.5,-h*.5,w,h)
       if(f>0&&lift===0){
          for(const b of [-86.5,86.5]){
             label(c,b<0?'東廊':'後院',0,b-42,19,ink)
             for(let j=0;j<4;j++)mattress(c,(j-1.5)*53,b+12,j!==2)
          }
       }else if(right){
          label(c,'第 二 班 課 表',0,-129,24,ink)
          const subjects=['國語','算術','習字','體操']
          for(let j=0;j<5;j++){
            line(c,-112,-99+j*55,112,-99+j*55,'#56443389',1)
            if(j<4)label(c,subjects[j],0,-72+j*55,22,indigo)
          }
       }else{
          label(c,'後 院 收',0,-5,31,ink)
          redStamp(c,83,33,'何')
       }
    }
    c.restore()
 }
 fold(stage===0?uv:1,0,true,W*.5,H)
 if(stage>0)fold(stage>1?1:uv,1,false,W*.5,H*.5)
 if(!q.solved){
   c.setLineDash([6,6])
   if(!stage)line(c,0,-176,0,175,red,2)
   else line(c,-286,0,0,0,red,2)
   c.setLineDash([])
   if(!stage)arrow(c,383,0,306,0,gold)
   else arrow(c,-334,39,-334,-56,gold)
   label(c,stage?'第二折':'第一折',341,134,20,gold,font)
 }
 c.restore()
 keyLine(c,font,q.solved?'E　把折好的纸收进衣袋':'沿箭头按住方向键，或按住鼠标左键拖动纸边')
}
function stamp(c,i,x,y,w){
 const [name,char]=stock24[i],color=[red,indigo,'#735229'][i]
 c.save();c.translate(x,y);c.scale(w,w)
 if(i===0){c.strokeStyle=color;c.lineWidth=4;c.strokeRect(-29,-29,58,58)}
 if(i===1)for(const s of [-1,1])line(c,-31,s*25,31,s*25,color,6)
 if(i===2)ring(c,0,0,33,null,color,4)
 label(c,char,0,0,33,color);c.restore()
}
function receipt(c,q,font){
 ticket(c,318,312,394,357,-.031,121)
 label(c,'接 濟 場 收 件 簿',318,179,29,ink)
 for(let j=0;j<4;j++)line(c,159,214+j*77,471,214+j*77,'#715439a6',1.62)
 for(let i=0;i<3;i++){
    const y=253+i*77
    label(c,['壹','貳','參'][i],192,y,22,'#6c5942')
    if(i===2&&!q.solved){
      label(c,'魏連山　代領',318,y,22,red)
      continue
    }
    const k=i===2?q.missing:q.order32[i]
    stamp(c,k,256,y,.737)
    label(c,['藥棉','白布','乾糧'][k],333,y,24,ink)
    label(c,i===2?'代領':'已收',423,y,17,red)
 }
 for(let j=0;j<3;j++){
    const k=q.fold29[j],x=736,y=194+116*j
    c.save();c.translate(x,y);c.rotate((j-1)*.024)
    ticket(c,0,0,337,93,0,143+j)
    for(let h=0;h<2;h++)ring(c,-145,-7+14*h,4,'#392a1b')
    stamp(c,k,-86,0,1)
    label(c,['藥　棉','白　布','乾　糧'][k],27,0,24)
    label(c,''+(j+1),135,0,28,indigo,font)
    if(j===q.selected){
       c.strokeStyle=q.wrong?red:gold;c.lineWidth=4;c.strokeRect(-166,-45,332,90)
       if(q.solved)redStamp(c,83,3,'收')
    }
    c.restore()
 }
 keyLine(c,font,q.solved?'E　把存根交给小魏':q.wrong?'这包已经签收。看看收件簿上的印记。':'1、2、3　选择包签　　E　登记')
}
function sole(c,flip,fit,tone){
 c.save();c.scale(flip,1)
 c.shadowColor='#22150870';c.shadowOffsetY=6;c.shadowBlur=12
 c.beginPath();c.moveTo(-9,-121)
 c.bezierCurveTo(-79,-123,-63,-45,-46,-6)
 c.bezierCurveTo(-23,36,-63,116,-7,119)
 c.bezierCurveTo(48,122,30,42,45,-12)
 c.bezierCurveTo(72,-96,43,-112,-9,-121)
 c.closePath();c.fillStyle=tone;c.fill()
 c.shadowColor='transparent'
 c.strokeStyle='#47321d';c.lineWidth=5;c.stroke()
 c.setLineDash([6,4]);c.strokeStyle='#e2c889';c.lineWidth=2.2;c.stroke();c.setLineDash([])
 c.beginPath();c.ellipse(-1,31,28,61,-.012,0,2*PI);c.fillStyle='#392819';c.fill()
 for(let j=0;j<11;j++){
   const x=(j-5)*8.7,y=-61+sin(.148*x)*3+abs(x)*.25
   if(!fit&&j>=3&&j<9)continue
   line(c,x,y,x+4,y+5,'#f4d69e',2.9)
 }
 for(let j=0;j<3;j++){
   if(fit&&j===2)continue
   const y=j*19-37
   for(const a of [1,-1]){
      ring(c,-22*a,y,4,'#76623f','#c6a86d',1)
      line(c,-22*a,y,19*a,y+14,'#c3a773',3.3)
   }
 }
 c.restore()
}
function pair(c,q,font){
 ticket(c,189,317,224,356,.037)
 c.save();c.translate(187,298);c.rotate(.087);sole(c,-1,true,'#544e3f');c.restore()
 label(c,'小 魏',189,454,22,ink)
 for(let j=0;j<3;j++){
   const k=q.fold29[j],x=413+195*j
   ticket(c,x,315,168,333,.024*(j-1),418+j)
   if(j===q.selected){
      c.strokeStyle=q.wrong?red:gold;c.lineWidth=4;c.strokeRect(x-84,145,168,339)
   }
   c.save();c.translate(x,294);c.rotate(-.04)
   sole(c,k===1?-1:1,k!==2,['#524c3e','#504d47','#45524d'][k]);c.restore()
   label(c,''+(j+1),x,447,25,ink,font)
 }
 keyLine(c,font,q.solved?'E　把两只鞋装在一起':q.wrong?'还得一左一右，针脚也得对得上。':'1、2、3　挑另一只鞋　　E　放在一起比一比')
}
function paint(node,q){
 const list=[...pages[q.kind]]
 if(q.kind==='tags32')list[3]='最后一包是'+stock24[q.missing][0]+'，小魏替'+stock24[q.missing][4]+'领了。'
 const {c,font}=base(node,q,list,'易 秋 生')
 if(q.kind==='tags32')receipt(c,q,font)
 else if(q.kind==='beds32')plan(c,q,font)
 else pair(c,q,font)
}
export function useHeng32(node,task,q,p,sound,held,finish,dt,tap,stats){
 if(!q.open){
   if(!tap)return '<kbd>E</kbd> '+pages[q.kind][4]
   if(!q.started){
      const signed=stats?.relief24?.cargo
      const order32=signed?.length===2?[...signed]:[1,0]
      const missing=[0,1,2].find(k=>!order32.includes(k))
      Object.assign(q,{started:true,order32,missing,progress32:0,stage32:0,cool:0})
   }
   Object.assign(q,{writing:true,open:true,inkX:0,inkY:0,drag:false})
   p.post17=true;node.setAttribute('aria-label',pages[q.kind][1])
   node.hidden=false;sound.play('leaf22',.06,.391);paint(node,q);return ''
 }
 p.post17=true;node.hidden=false
 if(q.solved){if(tap)finish();return ''}
 const dx=q.inkX,dy=q.inkY
 q.inkX=q.inkY=0
 const was=q.wrong
 q.wrong=max(0,q.wrong-dt);q.cool=max(0,q.cool-dt)
 let dirty=was&&!q.wrong
 if(q.kind==='beds32'){
    const move=q.stage32===0?-dx:-dy
    const key=q.stage32===0?held('ArrowLeft')||held('KeyA'):held('ArrowUp')||held('KeyW')
    if(!q.cool&&(key||q.drag&&move>0)){
       q.progress32=min(1,q.progress32+(key?dt*1.364:min(.19,move*.0047)))
       dirty=true
       if(q.progress32===1){
          sound.play('leaf22',-.014,.38)
          q.progress32=0;q.stage32++;q.cool=.146
          if(q.stage32===2)q.solved=true
       }
    }
 }else{
   const chosen=held('Digit1')?0:held('Digit2')?1:held('Digit3')?2:-1
   if(chosen>=0&&chosen!==q.selected){
     q.selected=chosen;q.wrong=0;dirty=true
     sound.play('leaf22',.062,.28)
   }
   if(tap){
     if(q.fold29[q.selected]===(q.kind==='shoes32'?0:q.missing)){
       q.solved=true;sound.play('use',.04,.433)
     }else q.wrong=1.7
     dirty=true
   }
 }
 if(dirty)paint(node,q)
 return ''
}
