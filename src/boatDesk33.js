// The same chipped cup on the school desk on two successive days.
// All coordinates are in ink29's 1024 x 668 logical canvas.
import {base,keyLine,bill,paper,label,line,ring,arrow,redStamp} from './ink29.js'

const {PI,cos,sin,sqrt,hypot,min,max}=Math
const ink='#372e25',umber='#845331',faint='#896c505a',red='#8c3928'
const clamp=x=>min(1,max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t
const sheets={
  foldShip33:{
    title:'算术本里的船',when:'一月三十日 · 夜',
    start:'沿旧折痕，把纸船折回去',end:'把纸船放回沈先生的桌上',
    solved:'乙字二十五。沈先生，缺的那一张找着了。',
    moves:[
      ['下',172,'先把上半页对折。杯底压过的印子还在。'],
      ['右',112,'左边这个角，贴着中缝折下来。'],
      ['左',112,'右角也折过来。两边正好对齐。'],
      ['上',112,'把前后两道纸边分别往上翻。'],
      ['下',154,'捏住两角，从中间撑开，再压成菱形。'],
      ['上',157,'把下角翻到顶。翻过来，再撑开一次。'],
      ['右',212,'捏稳左端，轻轻拉开右边的船头。']
    ]
  },
  signOver33:{
    title:'一个字也不少',when:'一月三十一日 · 北平城外',
    start:'掏出小赵给的铅笔',end:'把移交簿递给下一班',
    solved:'“魏来喜。”他把三个字念了一遍，我才松开手。',
    moves:[
      ['右',273,'经手人这一栏，先写个“魏”字。'],
      ['左',158,'笔尖钝了。翻过来，小赵把另一头也削好了。'],
      ['右',176,'我把笔又落了回去。来。'],
      ['右',204,'还差最后一个字。喜。'],
      ['上',201,'把往南送的信，递到下一班手里。']
    ]
  }
}
export const boatNames33=Object.fromEntries(Object.entries(sheets).map(([k,v])=>[k,v.title]))
const directions={下:[0,1,'↓'],右:[1,0,'→'],左:[-1,0,'←'],上:[0,-1,'↑']}

function outline(c,pts){
  c.beginPath()
  c.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
  c.closePath()
}
function poly(c,pts,fill,edge=null,width=.85){
  outline(c,pts)
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function card(c,x,y,w,h,seed,a=0,surface='bill'){
  c.save()
  c.translate(x,y);c.rotate(a)
  bill(c,w,h,seed,surface)
  c.restore()
}
function oval(c,x,y,a,b,fill,border=null,width=1){
  c.save();c.translate(x,y);c.scale(1,b/a);ring(c,0,0,a,fill,border,width);c.restore()
}
function cup(c,night){
  const x=842,y=196
  oval(c,x+9,y+16,85,52,'#24180e4d')
  ring(c,x-26,y+22,47,null,'#57362066',3)
  ring(c,x-24,y+24,46,null,'#e3bb7b54',1)
  oval(c,x+56,y+2,24,19,null,'#9e8c6f',11)
  oval(c,x+56,y-1,24,19,null,'#ddd6bb',7)
  const glaze=c.createLinearGradient(x-49,y-46,x+51,y+50)
  glaze.addColorStop(0,'#fff9e7');glaze.addColorStop(.63,'#cabb95');glaze.addColorStop(1,'#827354')
  ring(c,x,y+5,55,glaze,'#746243',1.3)
  ring(c,x,y,54,glaze,'#fffaeb',2)
  ring(c,x,y,49,null,'#355366',2.1)
  const tea=c.createRadialGradient(x+11,y+11,2,x,y,48)
  tea.addColorStop(0,night?'#bb8146':'#b18147')
  tea.addColorStop(.83,'#895424');tea.addColorStop(1,'#57321b')
  ring(c,x,y,45,tea,'#806340',1.2)
  c.strokeStyle='#ffdaa873';c.lineWidth=2
  c.beginPath();c.arc(x,y,41,.38,1.56);c.stroke()
  poly(c,[[x-47,y-26],[x-37,y-31],[x-42,y-22]],'#766e59')
  for(let j=0;j<5;j++)ring(c,x-34+3*j,y-17-4*j,1.2+.5*sin(j),'#f6e3af98')
}

function docket(c,found){
  card(c,806,386,223,214,333,-.035)
  c.save()
  c.translate(806,386);c.rotate(-.035)
  c.strokeStyle='#92613f';c.lineWidth=1.2;c.strokeRect(-98,-94,196,187)
  label(c,'轉  信  存  根',0,-69,24,ink)
  for(let j=0;j<4;j++)line(c,-98,-45+34*j,98,-45+34*j,'#976544aa',1.1)
  line(c,52,-45,52,57,'#9765449a')
  for(const [j,num] of ['二十四','二十五','二十六'].entries()){
    const y=-28+34*j
    if(j!==1||found){
      label(c,'乙字 '+num,-21,y,21,j===1?red:ink)
      line(c,64,y+1,71,y+7,red,2.1);line(c,71,y+7,84,y-8,red,2.3)
    }else line(c,-66,y+6,26,y+6,'#8658395a')
  }
  label(c,'北平城外　小學',0,76,17,umber)
  c.restore()
}

const side=136,drop=184
const left=[-side,side],right=[side,side],peak=[0,0]
const southWest=[-side,drop],southEast=[side,drop]
const band=[left,right,southEast,southWest]
function lesson(c){
  // Numbers and a damp ring on the loose arithmetic leaf. The reverse
  // carries the filing number, only legible after turning the lower edge.
  c.save();c.translate(0,-92)
  paper(c,272,184,335)
  label(c,'算　術',-36,-63,26,ink)
  label(c,'第 四 課',77,-62,17,umber)
  for(let j=0;j<4;j++)line(c,-117,-43+j*37,117,-43+j*37,'#54758870',1)
  for(const [j,example]of ['十二 加 九','廿七 減 三','五 乘 五'].entries()){
    label(c,example,-38,-24+j*37,20,'#433722')
    label(c,['廿一','廿四','廿五'][j],68,-22+j*37,19,ink)
    line(c,96,-21+j*37,101,-16+j*37,red,1.7)
    line(c,101,-16+j*37,114,-32+j*37,red,1.7)
  }
  ring(c,-69,16,39,null,'#91562e23',3)
  c.restore()
}
function panel(c,points,shade,edge='#805732'){
  c.save();outline(c,points);c.clip()
  c.save();c.translate(0,92)
  paper(c,278,194,334);c.restore()
  for(let y=19;y<drop;y+=28)line(c,-side,y,side,y,'#8054323d',.73)
  line(c,-97,0,-97,drop,'#8a423544',1)
  c.restore()
  poly(c,points,shade,edge)
}
function facet(c,points,tint){
  poly(c,points,tint)
  c.save()
  outline(c,points);c.clip()
  c.globalAlpha=.235;c.translate(0,91)
  paper(c,386,226,340)
  c.restore()
  poly(c,points,null,'#835e37',.79)
}

// Orthographic projection of a rigid flap rotating about a crease. The
// hinge is fixed. Mid-turn foreshortening, slant and shadow follow angle.
function hinge(c,a,b,angle,draw){
  const length=hypot(b[0]-a[0],b[1]-a[1])
  const u=(b[0]-a[0])/length,v=(b[1]-a[1])/length
  const nx=-v,ny=u,s=cos(angle)-1,t=sin(angle)
  const kx=s*nx-.124*t,ky=s*ny-.161*t,origin=nx*a[0]+ny*a[1]
  c.save()
  c.transform(1+kx*nx,ky*nx,kx*ny,1+ky*ny,-kx*origin,-ky*origin)
  draw(t)
  c.restore()
}

function firstFolds(c,i,t){
  const shift=i===0?t:1
  c.save()
  c.translate(366,318)
  c.scale(1+.695*shift,1+.695*shift)
  c.translate(0,-92*shift)
  if(!i){
    panel(c,[[-side,0],[side,0],southEast,southWest],'#b8874228')
    line(c,0,0,0,drop,'#71453255',1)
    hinge(c,[-side,0],[side,0],PI*t,s=>{
      if(t<=.5)lesson(c)
      else{
        c.scale(1,-1)
        panel(c,[[-side,0],[side,0],southEast,southWest],'#6f43291a')
      }
      c.globalAlpha=.22*s
      c.fillStyle='#5d381f';c.fillRect(-side,t>.5?0:-drop,272,184)
    })
    c.setLineDash([5,5]);line(c,-side,0,side,0,'#823e248a',1.4);c.setLineDash([])
  }else{
    panel(c,[left,peak,right],'#75523726')
    line(c,0,0,0,side,'#6e3c2f64',1)
    if(i<3)panel(c,band,'#b7772922')
    for(const s of [-1,1]){
      const index=s<0?1:2,f=i>index?1:i===index?t:0
      const corner=[side*s,0],top=[side*s,side]
      hinge(c,peak,top,PI*f,raise=>{
        panel(c,[peak,corner,top],f<=.5?'#723f1611':s<0?'#f6de9727':'#8a532328')
        c.globalAlpha=.22*raise
        poly(c,[peak,corner,top],'#533422')
      })
      if(i===index){
        c.setLineDash([5,4]);line(c,...peak,...top,'#84321efa',1.1);c.setLineDash([])
      }
    }
    if(i===3){
      // Turn the back lip away, then raise the front leaf over it.
      hinge(c,left,right,-PI*ease(t*2),()=>panel(c,band,'#5b2e2642'))
      hinge(c,left,right,PI*t,()=>{
        panel(c,band,'#f6d88723')
        if(t>.5){
          c.save();c.translate(0,160);c.scale(1,-1)
          label(c,'乙 字　第 二 十 五 號',0,0,16,red);c.restore()
        }
      })
    }
  }
  c.restore()
}

// The middle of a folded brim opens towards the viewer as the two ends
// meet. Each triangle stays the same size in 3-D. The view turns by 90°
// with the paper and finishes on the diamond, ready for the next fold.
function diamond(c,a,t,number){
  const angle=PI*.5*t,co=cos(angle),si=sin(angle)
  const spread=a*co,high=a*sqrt(2-co*co),mid=a*a/high
  const lift=sqrt(max(0,a*a-mid*mid))
  const apex=[0,0],left=[-spread*co,high],right=[spread*co,high]
  const front=[lift*si,mid],back=[-lift*si,mid]
  for(const [edge,crease,shade]of [
    [back,right,'#b3895d'],[back,left,'#e6c694'],[front,right,'#ceae7b'],[front,left,'#f1d5a1']
  ])facet(c,[apex,edge,crease],shade)
  if(number&&t<.5){
    c.save();c.globalAlpha=1-2*t
    poly(c,[[-spread*co,a-48],[spread*co,a-48],right,left],'#f0ce95','#83512d')
    label(c,'乙 字　第 二 十 五 號',0,a-24,16,red,'KaiTi,STKaiti,SimSun,serif',spread*co*1.817)
    c.restore()
  }
}

function launch(c,t){
  const a=side*.5
  // Opening the second diamond reveals a keel, two inside walls, then
  // the near gunwale. The centre retains the printed tip of the receipt.
  const r=ease(t)
  const X=mix(a,178,r),Y=mix(a,54,r),edge=mix(0,124,r)
  const low=mix(2*a,131,r)
  const top=[0,0],l=[-X,Y],v=[X,Y],l2=[-edge,low],v2=[edge,low]
  c.save();c.globalAlpha=r
  oval(c,4,low+3,X*.926,10,'#25130647')
  oval(c,10,low+4,X*.812,5,'#24120b63')
  c.restore()
  facet(c,[l,[-.41*X,Y-r*21],[.41*X,Y-r*21],v,v2,l2],'#78553e')
  facet(c,[l,l2,[0,low-17*r],[-.38*X,Y-r*15]],'#c2945b')
  facet(c,[v,v2,[0,low-17*r],[.38*X,Y-r*15]],'#a8814c')
  const corner=mix(a,edge,r),level=mix(a,low,r)
  facet(c,[[-corner,level],top,[0,low-16*r]],'#f7e4b8')
  facet(c,[[corner,level],top,[0,low-16*r]],'#e6be87')
  if(r>.23){
    c.save();c.globalAlpha=clamp((r-.23)*2.2)
    c.translate(-11,47);c.rotate(-.27)
    label(c,'乙',0,0,14,red)
    c.restore()
  }
  const bow=[0,mix(a,92,r)]
  facet(c,[l,bow,[0,low],l2],'#ecd1a0')
  facet(c,[v,bow,[0,low],v2],'#dbb67d')
  if(r>.24){
    c.save();c.globalAlpha=clamp((r-.24)*2)
    line(c,l[0]+4,l[1]+3,0,bow[1]+2,'#fff1c8',1.23)
    line(c,0,bow[1]+2,v[0]-4,v[1]+3,'#fce2ab',1.17)
    line(c,-edge,low-7,edge,low-7,'#a47241',.95)
    label(c,'二 十 五',.52*edge,low-19,13,red)
    c.restore()
  }
}

function finalFolds(c,i,t){
  c.save()
  c.translate(366,318)
  if(i===4){
    c.scale(1.695,1.695)
    c.translate(0,-mix(92,side/Math.SQRT2,t))
    diamond(c,side,t,true)
  }else if(i===5){
    const f=ease(t/.567),turn=ease((t-.567)/.433)
    const a=side/Math.SQRT2
    c.scale(1.695,1.695)
    c.translate(0,-a*(1-.5*f+(.5*Math.SQRT2-.5)*turn))
    if(t<.567){
      const l=[-a,a],r=[a,a]
      facet(c,[l,peak,r],'#e5c18d')
      line(c,0,0,0,a,'#946541',1)
      hinge(c,l,r,PI*f,()=>{
        facet(c,[l,[0,2*a],r],'#efd5ac')
        line(c,0,a,0,2*a,'#ad764a',1)
      })
    }else diamond(c,a,turn,false)
  }else{
    c.scale(1.695,1.695);c.translate(0,-side/2)
    launch(c,t)
  }
  c.restore()
}

// The signature in a 1949 register uses 魏來喜. Each stroke is a small
// polyline. The graphite follows the tip rather than revealing a font
// through a rectangular mask. A pen lift travels to the following stroke.
const names=[
  [ // 魏
    [[36,6],[22,11],[8,13]],[[5,22],[42,19]],[[24,10],[23,49]],
    [[22,23],[15,32],[4,43]],[[25,25],[34,30],[41,38]],
    [[25,44],[14,65],[12,70],[28,77],[40,89]],
    [[35,55],[31,68],[24,78],[13,87],[4,90]],[[4,59],[43,54]],
    [[67,4],[61,15]],[[49,16],[49,52]],[[49,16],[86,14],[84,49]],
    [[49,32],[84,30]],[[67,16],[66,45]],[[48,50],[84,48]],
    [[62,36],[60,56],[54,73],[46,83],[34,94]],
    [[68,50],[65,70],[65,84],[70,88],[85,88],[94,85],[96,73]],
    [[81,54],[73,71],[87,68]],[[84,61],[91,73]]
  ],
  [ // 來
    [[9,23],[89,20]],[[50,5],[49,93],[43,89]],
    [[29,28],[24,41],[10,55]],[[26,37],[34,43],[39,51]],
    [[75,27],[70,40],[60,50]],[[72,36],[80,46],[91,51]],
    [[49,34],[38,58],[26,72],[5,86]],[[50,37],[63,57],[76,72],[94,81]]
  ],
  [ // 喜
    [[10,15],[88,12]],[[49,4],[49,26]],[[18,26],[79,24]],
    [[24,33],[25,47]],[[24,33],[76,31],[74,46]],[[25,47],[75,45]],
    [[30,51],[38,61]],[[71,49],[62,61]],[[5,63],[94,60]],
    [[18,71],[19,94]],[[19,71],[81,69],[79,92]],[[19,92],[79,89]]
  ]
]
function planName(paths,index){
  const points=[],X=189+index*164,scale=1.387
  let total=0,last=null
  for(const path of paths){
    let lifted=true
    for(const [u,v] of path){
      const pt=[X+(u-50)*scale+(52-v)*.027,344+(v-50)*scale]
      if(last){
        const weight=lifted?11:min(56,max(9,hypot(pt[0]-last[0],pt[1]-last[1])))
        points.push({from:last,to:pt,start:total,weight,lifted})
        total+=weight
      }
      last=pt;lifted=false
    }
  }
  return {points,total,start:points[0].from,end:last}
}
const writing=names.map(planName)
function writeName(c,plan,f){
  const amount=f*plan.total
  let tip=plan.start
  for(const segment of plan.points){
    if(amount<=segment.start)break
    const {from:[x,y],to:[X,Y],weight,lifted}=segment
    const t=clamp((amount-segment.start)/weight)
    tip=[mix(x,X,t),mix(y,Y,t)]
    if(!lifted){
      line(c,x,y,...tip,'#625149',4.237)
      line(c,x+.4,y-.7,tip[0]+.45,tip[1]-.7,'#382e27de',2.266)
      line(c,x-1.433,y+.6,tip[0]-1.124,tip[1]+.6,'#35292377',.6)
    }
  }
  return tip
}
const angle=-.953,halfPen=74
function pencil(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(a)
  poly(c,[[-76,4],[-48,-5],[57,-5],[76,4],[54,12],[-46,12]],'#3622173d')
  c.fillStyle='#673f20';c.fillRect(-52,-8,109,16)
  c.fillStyle='#b88036';c.fillRect(-52,-6,109,9)
  c.fillStyle='#d9aa63';c.fillRect(-52,-7,109,3)
  line(c,-52,3,56,3,'#8d592b',1.4)
  for(const side of [-1,1]){
    const stop=side<0?51:57
    const head=side*stop
    poly(c,[[head,-8],[side*halfPen,0],[head,8],[head+side*2,2],[head-side*1.5,-3]],'#c8995e','#82562c')
    poly(c,[[side*68,-2.25],[side*halfPen,0],[side*68,2.25]],ink)
  }
  // The two painted bands make the change of ends visible during the turn.
  for(const x of [-39,-32])line(c,x,-7,x,7,'#6b2a1c',3)
  for(let k=0;k<9;k++)line(c,-15+7*k,.4,-13+7*k,-2,'#e6b765',1)
  c.restore()
}
function penCentre([x,y]){
  return [x+halfPen*cos(angle),y+halfPen*sin(angle)]
}
function letter(c,t){
  // The sleeve on the far edge of the desk belongs to the next clerk.
  // The envelope passes under its lip; the grey twine remains above it.
  const f=ease(t)
  card(c,805,370,267,206,338,.015,'slate')
  label(c,'轉 寄　南 行',807,294,20,'#d3c598')
  line(c,696,313,916,313,'#c3ac6c96',1)
  c.save()
  c.translate(809-7*f,424-87*f);c.rotate(.083-.111*f)
  bill(c,228,129,339)
  poly(c,[[-114,-65],[0,1],[114,-65]],'#70563428','#a38251')
  line(c,-113,64,-41,-18,'#ae8a58')
  line(c,113,64,41,-18,'#ae8a58')
  c.fillStyle='#a28758';c.fillRect(-3,-62,6,124)
  c.fillStyle='#f5dc9e';c.fillRect(-1,-62,1.5,124)
  ring(c,0,2,11,'#884333','#712b20',1.6)
  ring(c,0,2,6,null,'#cb8460',1)
  label(c,'南 轉',-52,17,22,ink)
  c.restore()
  c.fillStyle='#615033';c.fillRect(678,309,254,19)
  line(c,681,318,928,318,'#b68f5b',3.9)
  line(c,681,316,928,316,'#ebcb87',1)
  if(f>.864){
    c.save();c.globalAlpha=clamp((f-.864)/.136)
    label(c,'下 一 班　收 訖',807,441,22,'#eee1c2')
    c.restore()
  }
}
function signPage(c,i,t){
  card(c,359,314,572,366,336,-.009,'slate')
  card(c,357,313,559,348,337)
  c.strokeStyle='#925b3d';c.lineWidth=1.2;c.strokeRect(95,153,525,319)
  line(c,95,215,620,215,'#915f45',1.5)
  line(c,95,257,620,257,'#915f45')
  line(c,95,429,620,429,'#915f45')
  label(c,'北 平　移 交 簿',301,184,26)
  label(c,'民國三十八年一月三十一日',465,237,17,umber)
  label(c,'轉 寄 信 件　　經 手 人',201,237,17,umber)
  redStamp(c,494,184,'核')
  for(let k=0;k<3;k++){
    const x=189+k*164
    c.strokeStyle='#99644292';c.lineWidth=1.2;c.strokeRect(x-76,270,152,147)
    c.setLineDash([4,6])
    line(c,x,271,x,416,faint,1)
    line(c,x-75,344,x+74,344,faint,1)
    c.setLineDash([])
  }
  label(c,'乙字第二十五號　　已補入冊',352,450,18,umber)
  const tipA=writeName(c,writing[0],i===0?t:1)
  const tipB=writeName(c,writing[1],i<2?0:i===2?t:1)
  const tipC=writeName(c,writing[2],i<3?0:i===3?t:1)
  const stage=i>=5?1:i===4?t:0
  letter(c,stage)
  if(i===1){
    const [x,y]=penCentre(writing[0].end)
    const [X,Y]=penCentre(writing[1].start)
    const f=ease(t)
    pencil(c,mix(x,X,f),mix(y,Y,f)-22*sin(PI*f),angle-PI*f)
  }else if(i<4){
    const centre=penCentre(i===0?tipA:i===2?tipB:tipC)
    pencil(c,...centre,i===0?angle:angle-PI)
  }else{
    const [x,y]=penCentre(writing[2].end),f=ease(stage*2.8)
    pencil(c,mix(x,578,f),mix(y,495,f),mix(angle-PI,-PI+.036,f))
  }
}

function paint33(node,q){
  const text=sheets[q.kind],index=q.boatStep33,move=text.moves[index]
  const {c,font}=base(node,q,[text.when,text.title,move?.[2],text.solved],'魏 来 喜')
  const folding=q.kind==='foldShip33'
  const t=ease(q.boatProgress33)
  card(c,512,318,914,393,330,0,'board')
  if(folding){
    docket(c,index>3||index===3&&t>.785)
    if(index<4)firstFolds(c,index,t)
    else finalFolds(c,index,q.solved?1:t)
  }else signPage(c,index,q.solved?1:q.boatProgress33)
  cup(c,folding)
  if(q.solved){keyLine(c,font,'E　'+text.end);return}
  const [u,v,icon]=directions[move[0]]
  const wrong=q.wrong>0
  c.save()
  c.translate(674,184)
  ring(c,0,0,32,'#30241bea',wrong?'#eba17b':'#cba568',1.5)
  c.beginPath();c.arc(0,0,28,-PI/2,PI*(2*q.boatProgress33-.5))
  c.strokeStyle='#ffd587';c.lineWidth=3;c.stroke()
  arrow(c,-u*13,-v*13,u*12,v*12,wrong?'#ffad87':'#ffedbc')
  c.restore()
  keyLine(c,font,(wrong?'沿箭头方向继续　　':'')+'按住 '+icon+'　或按住鼠标左键向'+move[0]+'拖动　　'+(index+1)+' / '+text.moves.length)
}
export function useBoat33(node,task,q,p,sound,held,finish,dt,tap){
  const text=sheets[q.kind]
  if(!text||q.done)return ''
  if(!q.open){
    if(!tap)return '<kbd>E</kbd> '+text.start
    if(q.boatStep33===undefined)Object.assign(q,{
      started:true,boatStep33:0,boatProgress33:0,boatDrift33:0,wrong:0,solved:false
    })
    Object.assign(q,{open:true,writing:true,inkX:0,inkY:0,drag:false})
    node.hidden=false;p.post17=true
    node.setAttribute('aria-label',text.title)
    paint33(node,q);sound.play('leaf22',-.03,.39)
    return ''
  }
  const resume=node.hidden
  node.hidden=false;q.writing=true;p.post17=true
  const mx=q.drag?q.inkX||0:0,my=q.drag?q.inkY||0:0
  q.inkX=q.inkY=0
  if(q.solved){
    if(resume)paint33(node,q)
    if(tap&&!q.handed33){q.handed33=true;finish()}
    return ''
  }
  const move=text.moves[q.boatStep33]
  const [u,v]=directions[move[0]]
  const tick=min(.1,max(0,dt))
  const rate=(q.kind==='foldShip33'?281:228)*tick
  const down=(a,b)=>Number(!!(held(a)||held(b)))
  const dx=mx+rate*(down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'))
  const dy=my+rate*(down('ArrowDown','KeyS')-down('ArrowUp','KeyW'))
  const travel=hypot(dx,dy),projection=u*dx+v*dy
  const expired=q.wrong>0
  q.wrong=max(0,q.wrong-tick)
  let dirty=resume||(expired&&!q.wrong)
  if(travel<.01)q.boatPrior33=null
  else if(projection>travel*.572){
    q.boatDrift33=q.wrong=0
    q.boatProgress33=clamp(q.boatProgress33+projection/move[1]);dirty=true
    if(q.boatProgress33>=1){
      q.boatPrior33=move[0]
      q.boatStep33++
      q.boatProgress33=0
      if(q.boatStep33===text.moves.length){
        q.solved=true;sound.play('use',.03,.442)
      }else sound.play('leaf22',.041,q.kind==='foldShip33'?.287:.161)
    }
  }else{
    const previous=directions[q.boatPrior33]
    if(!previous||previous[0]*dx+previous[1]*dy<travel*.572)q.boatDrift33+=travel
  }
  if(!q.solved&&(tap||q.boatDrift33>28)){
    if(!q.wrong){sound.play('leaf22',-.04,.121);dirty=true}
    q.wrong=1.08;q.boatDrift33=0
  }
  if(dirty)paint33(node,q)
  return ''
}
