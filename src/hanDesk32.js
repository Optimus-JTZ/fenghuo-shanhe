import {base,keyLine,label,ring,line,arrow,bill,paper,redStamp} from './ink29.js'
const {PI,abs,hypot,min,max,round,sin,cos}=Math
const ink='#43301e',russet='#893a28',chalk='#f8efd4',slate='#334337',brass='#d5ae66'
const hints={
  manifest32:['六月下旬 · 汉口','装车清单','把铜尺沿箱号往右推，逐一核对粉笔印',
    '八道白印。第九栏，我留给了师父的量具。','取下司磅房的装车清单'],
  receipt32:['十月廿四 · 汉口','末班船的回执','在“小”字旁写一个“丁”字',
    '小丁，名字先写上。到了上游，我给你打块工牌。','把最后一张回执铺在九号箱上']
}
export const hanNames32=Object.fromEntries(Object.entries(hints).map(([k,v])=>[k,v[1]]))
const limit=(n,l,h)=>max(l,min(n,h))
const first=216,spacing=74,last=first+8*spacing
const pen=[
  [259,266,429,262,'横，从左往右写'],
  [345,264,344,407,'笔尖落在横的中间，往下写'],
  [344,407,312,386,'收笔，朝左上方勾一下']
]
function leaf(c,x,y,w,h,id,rot=0,kind='bill'){
  c.save();c.translate(x,y);c.rotate(rot)
  bill(c,w,h,id,kind)
  c.restore()
}
function outlines(c,x,y,w,h,color,r=1){
  c.strokeStyle=color;c.lineWidth=r;c.strokeRect(x,y,w,h)
}
function curve(c,xy,shade,width){
  c.beginPath();c.moveTo(...xy[0])
  for(let i=1;i<xy.length;i++)c.lineTo(...xy[i])
  c.strokeStyle=shade;c.lineWidth=width;c.stroke()
}
function metal(c,x,y,w){
  const g=c.createLinearGradient(x,y,x+w,y+w*.23)
  for(const [t,col]of [[0,'#6e4425'],[.18,'#d8a45b'],[.42,'#ebc77a'],[.63,'#ae7734'],[.85,'#d2a665'],[1,'#80582e']])g.addColorStop(t,col)
  return g
}
function plate(c,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  c.fillStyle=metal(c,-64,0,128);c.fillRect(-64,-21,128,42)
  outlines(c,-63,-20,126,40,'#653f24',2)
  outlines(c,-58,-16,116,32,'#f3d397',.9)
  ring(c,-46,0,5,'#322318','#ae7d3d',2)
  label(c,'馮 鐵 生',9,0,19,'#5b381e')
  c.restore()
}
function manifest(c,q,font){
  // The marks and receipt share the same axis. Sliding over one tick
  // registers that mark even on a frame spanning several adjacent cells.
  leaf(c,512,202,795,163,320,0,'board')
  c.save();c.translate(512,202);paper(c,773,142,321,'slate');c.restore()
  for(const x of [146,878])for(const y of [148,255]){
    ring(c,x,y,5,'#3c2b1b','#a08357',1.2)
    line(c,x-2,y+1,x+2,y-2,'#b49966',1)
  }
  label(c,'裝　車　記　號',512,157,23,'#e6dfc7')
  leaf(c,512,394,774,222,322)
  outlines(c,142,298,740,192,'#976041',1.15)
  outlines(c,147,303,730,182,'#96604188')
  label(c,'漢　口　轉　運　貨　單',512,326,23,ink)
  line(c,179,346,845,346,'#986449',1.8)
  line(c,179,385,845,385,'#986449',1.2)
  line(c,179,448,845,448,'#986449',1.8)
  const picked=limit(round((q.ruler32-first)/spacing),0,8)
  const errors=q.wrong>0
  for(let i=0;i<9;i++){
    const X=first+spacing*i
    if(i<8){
      const d=sin(17.34*i+1)*5.8,slant=(i%3)*3+5
      for(let j=-2;j<=2;j++){
        line(c,X-slant+1.25*j,235+d+.46*j,X+slant+1.4*j,191+d+.79*j,j%2?'#eff2d8bd':'#fff4dbea',2.4)
      }
      for(let j=0;j<23;j++){
        c.fillStyle=j%2?'#e5e9db70':'#ffffff6e'
        c.fillRect(X+8*sin(j*2.428+i),204+21*cos(j)+d,1.7,.7)
      }
    }
    line(c,X-37,346,X-37,448,'#956c4a',1.2)
    label(c,'壹貳參肆伍陸柒捌玖'[i],X,366,22)
    if(i<q.marks32){
      curve(c,[[X-13,419],[X-4,428],[X+16,402]],ink,3.7)
      line(c,X-4,428,X+18,403,'#48312099',1.3)
    }
    if(i===8&&q.solved){
      c.save();c.translate(X,416);c.rotate(-.137);c.scale(1.083,.902)
      ring(c,0,0,19,null,russet,3.7)
      ring(c,1,-1,21,null,'#a3412b90',1.1);c.restore()
    }
  }
  line(c,845,346,845,448,'#956c4a',1.2)
  label(c,'存　根',213,467,18,'#6d4e35')
  label(c,'漢口車站　司磅',725,466,17,'#785a3e')
  plate(c,497,474,-.038)
  if(q.solved){redStamp(c,860,310,'核');keyLine(c,font,'E　收好货票');return}
  const X=q.ruler32
  // Brass cursor and the open window through which both slips are read.
  c.fillStyle=metal(c,X-33,226,66)
  c.fillRect(X-31,176,5,265);c.fillRect(X+26,176,5,265)
  c.fillRect(X-31,176,62,7);c.fillRect(X-31,435,62,7)
  c.fillRect(X-35,250,70,25)
  for(let i=-3;i<=3;i++)line(c,X+i*8,251,X+i*8,i===0?263:257,'#744829',1.17)
  ring(c,X-24,266,3,'#725431');ring(c,X+24,266,3,'#725431')
  outlines(c,first+picked*spacing-32,390,64,52,errors?russet:'#a37838',2.1)
  if(q.marks32<8){
    arrow(c,min(805,X+45),226,min(858,X+94),226,brass)
  }else if(picked===8)ring(c,X,416,19,null,'#9c573273',1.6)
  keyLine(c,font,errors?(q.marks32<8?'还有白印没核，继续向右推。':'这栏已经装车，把铜尺移到空栏。'):
    q.marks32<8?'左右移动鼠标或按方向键　　已核对 '+q.marks32+' 道粉笔印':'把铜尺对准空栏　　按 E 或点左键圈记')
}
function chest(c,q){
  c.save();c.translate(715,327)
  leaf(c,0,0,385,338,326,0,'board')
  for(let j=-2;j<3;j++){
    line(c,-189,63*j,189,63*j,'#402613aa',3.2)
    line(c,-189,63*j+2,189,63*j+2,'#cfa06383',1.3)
  }
  for(const a of [-1,1]){
    const x=a*157
    c.fillStyle=metal(c,x-16,0,29);c.fillRect(x-15,-171,30,341)
    outlines(c,x-15,-171,30,340,'#593719',1.7)
    for(const y of [-151,-103,-58,-9,39,96,151])ring(c,x,y,3.6,'#704627','#d0a577',1)
  }
  leaf(c,0,-103,218,66,327,-.013)
  outlines(c,-101,-130,202,55,russet,1.5)
  label(c,'第 九 號',0,-103,30,russet)
  c.fillStyle='#1e170f';c.fillRect(-135,-41,270,94)
  line(c,-132,52,132,52,'#c49a5a',3)
  for(let i=0;i<4;i++)line(c,-112,43-i*5,108,41-i*5,'#d7bd8b',4.5)
  plate(c,0,109,-.089)
  if(q.solved){
    leaf(c,-3,7,174,64,328,-.064)
    label(c,'小　丁',0,8,30,ink)
    line(c,-133,36,130,36,'#604126',6)
  }
  c.restore()
}
function receipt(c,q,font){
  const stage=q.hanStep,finished=q.solved,sliding=stage===3
  chest(c,q)
  if(!finished){
    const f=sliding?q.trace32:0,k=1-.568*f
    c.save()
    c.translate(301+411*f,315+13*f)
    c.rotate(-.075*f)
    c.scale(k,1-.774*f)
    c.translate(-301,-315)
    leaf(c,301,315,388,372,325)
    outlines(c,126,148,350,334,'#88613b',1.3)
    outlines(c,131,153,340,324,'#92694795')
    label(c,'漢 口  ·  登 船 回 執',301,186,24,ink)
    line(c,131,212,471,212,'#9c684b',1.3)
    line(c,131,434,471,434,'#9c684b',1.3)
    line(c,247,213,247,432,'#9c684b70',1)
    label(c,'小',190,324,83,ink)
    label(c,'民國廿七年十月廿四日',301,457,18,'#755334')
    if(!sliding){
      c.setLineDash([6,8])
      line(c,355,214,355,430,'#83532b3d',1.5)
      line(c,248,321,469,321,'#83532b3d',1.5)
      c.setLineDash([])
    }
    for(const [i,[x,y,X,Y]] of pen.entries()){
      const t=i<stage?1:i===stage?q.trace32:0
      if(t<1)line(c,x,y,X,Y,'#62402a34',6.8)
      if(t>0){
        const U=x+(X-x)*t,V=y+(Y-y)*t
        line(c,x,y,U,V,ink,6.9)
        line(c,x-.9,y+1.4,U+.6,V+1.8,'#684424b3',2.1)
        ring(c,U,V,3.8,ink)
      }
    }
    if(!sliding){
      const [x,y,X,Y]=pen[stage],t=q.trace32
      const u=x+(X-x)*t,v=y+(Y-y)*t
      const len=hypot(X-u,Y-v)
      ring(c,u,v,7,russet,'#ecd1a1',1.6)
      if(len>17)arrow(c,u,v,u+(X-u)*.832,v+(Y-v)*.832,russet)
    }
    c.restore()
    if(sliding&&f<.5)arrow(c,493,327,551,327,chalk)
  }else{
    c.save();c.translate(283,327);c.rotate(-.094)
    bill(c,274,166,329);label(c,'上 水 存 根',0,-43,24)
    line(c,-107,-18,107,-18,'#85543a73')
    label(c,'九　號',-42,22,26,ink)
    redStamp(c,74,27,'收')
    c.restore()
  }
  const prompt=finished?'E　合上九号箱，提起灯':sliding?'按住左键往右推，或按住 →，把纸条夹进箱里':
    (q.wrong>0?'这笔写偏了。':'')+pen[stage][4]+'　　按住左键描写或用方向键'
  keyLine(c,font,prompt)
}
function redraw(node,q){
  const kind=q.kind,cue=hints[kind].slice()
  if(kind==='manifest32'&&q.marks32===8)cue[2]='货单上，哪一栏还空着？'
  if(kind==='receipt32'&&q.hanStep===3)cue[2]='趁灯还亮着，把纸条夹在图纸中间。'
  const {c,font}=base(node,q,cue,'冯 铁 生')
  if(kind==='manifest32')manifest(c,q,font)
  else receipt(c,q,font)
}
export function useHan32(node,task,q,p,sound,held,finish,dt,tap){
  if(!q.open){
    if(!tap)return '<kbd>E</kbd> '+hints[q.kind][4]
    if(!q.started)Object.assign(q,{started:true,marks32:0,ruler32:first-39,hanStep:0,trace32:0,
      drift32:0,wrong:0,solved:false,prior32:-1})
    Object.assign(q,{open:true,writing:true,inkX:0,inkY:0,drag:false,drag32:false,stroke32:0})
    p.post17=true;node.hidden=false
    node.setAttribute('aria-label',hanNames32[q.kind]);redraw(node,q);sound.play('leaf22',-.035,.384)
    return ''
  }
  p.post17=true;node.hidden=false;q.writing=true
  const dx=limit(q.inkX||0,-160,160),dy=limit(q.inkY||0,-160,160)
  q.inkX=q.inkY=0
  if(q.solved){if(tap)finish();return ''}
  const h=+!!(held('ArrowRight')||held('KeyD'))-!!(held('ArrowLeft')||held('KeyA'))
  const v=+!!(held('ArrowDown')||held('KeyS'))-!!(held('ArrowUp')||held('KeyW'))
  const tick=limit(dt,0,.1)
  const expired=q.wrong>0
  q.wrong=max(0,q.wrong-dt)
  let dirty=expired&&q.wrong===0
  function done(){q.solved=true;q.wrong=0;dirty=true;sound.play('use',.014,.427)}
  function retry(){
    if(!q.wrong)sound.play('leaf22',-.039,.177)
    q.wrong=1.61;dirty=true
  }
  if(q.kind==='manifest32'){
    if(q.drag&&!q.drag32)q.stroke32=0
    if(q.drag||q.drag32)q.stroke32+=hypot(dx,dy)
    const click=!q.drag&&q.drag32&&q.stroke32<7
    q.drag32=!!q.drag
    const move=limit(q.ruler32+h*tick*334+dx,first-39,last)
    if(move!==q.ruler32){
      q.ruler32=move;dirty=true;q.wrong=0
      const count=limit(1+Math.floor((move-first+8)/spacing),0,8)
      if(count>q.marks32){
        q.marks32=count
        sound.play('leaf22',.024,.121)
      }
    }
    if(tap||click){
      if(q.marks32===8&&q.ruler32>=last-spacing*.5)done()
      else retry()
    }
  }else{
    const stage=q.hanStep
    const ax=h*256*tick+(q.drag?dx:0),ay=v*256*tick+(q.drag?dy:0)
    const length=hypot(ax,ay),unit=stage===0||stage===3?0:stage===1?1:2
    const projection=unit===0?ax:unit===1?ay:-ax
    const previous=q.prior32
    const heldPrevious=previous===0&&ax>abs(ay)||previous===1&&ay>abs(ax)||previous===2&&-ax>abs(ay)
    if(length<.001)q.prior32=-1
    else if(projection>length*.556){
      q.prior32=-1;q.wrong=q.drift32=0;dirty=true
      q.trace32=min(1,q.trace32+projection/[171,143,47,229][stage])
      if(q.trace32>=1){
        if(stage===3)done()
        else{
          q.hanStep++;q.trace32=0;q.prior32=unit
          sound.play('leaf22',.064,.221)
        }
      }
    }else if(!heldPrevious){
      q.drift32+=length
      if(q.drift32>21){
        // A slip never destroys a finished stroke or tears up the paper.
        q.trace32=0;q.drift32=0;retry()
      }
    }
    if(tap&&!q.solved)retry()
  }
  if(dirty)redraw(node,q)
  return ''
}
