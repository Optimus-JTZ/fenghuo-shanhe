import {pitch28} from './roof28.js'
import {tileRoof28} from './roofing28.js'
import {reedCourse29} from './straw29.js'
import {faceStyle27} from './frontage27.js'
import {addCarpentry19} from './structure19.js'
const {min,max,PI,atan,ceil,abs,hypot}=Math,H=PI*.5
const steel=0x545850,brass=0xaa8052
// Short bolted ties join the adjoining curved roof bays. The physical
// members are tangent strips, not one solid box over the whole arch.
function bow(k){
  const {p,site,U,V,t,eaves,box,draw,rod,element}=k
  // Put the first transverse seam inside the tie, leaving a short drip
  // edge outside the masonry. A former even division put much of the
  // two end sheets over the wall and the return beam, not the open bay.
  const rise=p.h-eaves-.156,b=V+.113,W=p.w+.222,n=V>3?8:4,m=U>3.4?3:2
  const returnSpan=min(1.836,V*.757),inner=b-returnSpan
  const joint=i=>i===0?-b:i===n?b:-inner+2*inner*(i-1)/(n-2)
  const pitch=z=>eaves+.066+(rise-.066)*(1-(z/V)**2)
  for(let j=0;j<n;j++){
    const z=(joint(j)+joint(j+1))*.5,d=joint(j+1)-joint(j)
    const low=pitch(z-d*.5),high=pitch(z+d*.5),Y=(low+high)*.5,s=(low-high)/d
    const a=atan(s),len=hypot(d,high-low),span=W/m
    for(let i=0;i<m;i++){
      const x=(i+.5-.5*m)*span
      const q=element('roof',x,Y,z,span,.169,d,'zinc',steel,{slope28:s,strength:.843,invisible:true})
      pitch28(q,q.box);p.decks.push(q)
      box('zinc',x,Y+.032,z,span+.001,.063,len+.014,0x796c55,q,a)
      box('oak',x,Y-.037,z,span,.074,len+.003,0x705333,q,a)
      const count=ceil(span/.142)
      for(let b=0;b<count;b++){
        const u=x+span*((b+.5)/count-.5)
        box('zinc',u,Y+.072,z,span/count*.389,.032,len+.021,(i+j)%3===0?0x86755d:0x787062,q,a)
        if(b%3===0){
          const h=(j%2?.36:-.36)*d
          draw('tube','steel',u,Y-h*s+.103,z+h,.014,.017,.013,brass,q,a)
        }
      }
      box('steel',x,Y-.106,z,span,.062,.061,steel,q,a)
      for(const u of [-.5,.5])box('zinc',x+u*(span-.02),Y-.097,z,.065,.216,len+.041,0x695d48,q,a)
      const end=i===0?-1:i===m-1?1:0
      if(!end)continue
      const X=end*(U-t*.5),steps=ceil(d/.217)
      for(let h=0;h<steps;h++){
        const Z=z+d*((h+.5)/steps-.5),H0=Y-(Z-z)*s-eaves
        if(H0<.021||abs(Z)>V)continue
        const piece=element('item',X,eaves+H0*.5-.019,Z,t,H0+.039,d/steps+.014,'brick',p.tint,{frame:q,strength:.713})
        if(j%2)box('slate',X+end*t*.5,eaves+H0-.145,Z,.07,.033,d/steps+.014,0x897566,piece)
      }
      box('steel',end*(U+.12),Y,z,.106,.247,len+.044,0x635846,q,a)
    }
  }
  for(const x of [-U+.305,0,U-.305]){
    const beam=element('beam',x,eaves-.194,0,.127,.117,p.d-.074,'steel',steel,{axis:1,side:x<0?-1:1,strength:1.49})
    box('steel',x,eaves-.125,0,.189,.039,p.d-.046,steel,beam)
    for(let j=0;j<n;j++){
      const Z=max(-V,joint(j)),D=min(V,joint(j+1))-Z
      rod(beam,[x,eaves-.14,Z],[x,pitch(Z+D)-.157,Z+D],.041,'zinc',0x655749)
      rod(beam,[x,pitch(Z)-.15,Z],[x,eaves-.172,Z+D],.031,'zinc',0x695b4d)
      box('zinc',x,eaves-.135,Z,.167,.139,.163,steel,beam)
      for(const s of [-1,1])draw('tube','steel',x+.093*s,eaves-.136,Z,.017,.047,.017,brass,beam,0,0,H)
    }
  }
}
function terrace(k){
  const {site,p,U,V,stone,box,draw}=k
  const chunk=(kind,level,x,y,z,w,h,d,mat,col,opt={})=>{
    const q=site.part(p,kind,level,x,y,z,w,h,d,mat,col,opt)
    if(!opt.invisible)box(mat,x,y,z,w,h,d,col,q)
    return q
  }
  p.style='bunker'
  addCarpentry19({site,p,kit:site.fabric,element:chunk,box,shape:draw,style:'wall',shade:p.tint,timber:p.wood,trim:0x918572})
  for(const q of p.decks){
    if(q.kind!=='roof')continue
    const side=q.x>0?1:-1
    box(stone,side*(U-.069),p.h+.18,0,.263,.346,p.d+.013,0xb6b09f,q)
    box('slate',side*(U-.069),p.h+.372,0,.346,.061,p.d+.027,0x877867,q)
    for(const a of [-1,1]){
      const Z=a*(V-.052)
      box(stone,q.x,p.h+.159,Z,q.w,.318,.324,0xb9a684,q)
      for(let j=0;j<10;j++){
        const X=(j+.5)*U/10*side
        const h=j<2?.617:j<4?.453:.278
        box('plaster',X,p.h+h*.5+.088,Z,U/10,h,.257,0xc6ac87,q)
        box('slate',X,p.h+h+.079,Z,U/10,.089,.378,0x9c8265,q)
      }
      for(const h of [.19,.366])box('slate',q.x,p.h+h,Z+.164*a,q.w,.04,.059,0x837662,q)
    }
  }
}
function cottage(k){
  const {p,U,V,t,eaves,reed,salt,box,draw,rod,element}=k
  const [facade,col]=faceStyle27(p,0,p.material,p.tint)
  const wood=p.wood,peak=p.h-.163,over=salt?.716:reed?.639:.49,span=V+over
  tileRoof28({...k,gable28:(q,...a)=>box(facade,...a,col,q)},
    {wall:t,over,cap:.137,n:3,beams:[-U+.32,-1.19,1.19,U-.32],eaves,wood,paint:salt?0x615c54:0x5a5650,thatch29:reed?reedCourse29:null})
  if(reed||salt)return
  // A battered, tile-capped kitchen flue. Its flaunching belongs to the
  // actual quadrant it passes through, not an unbreakable rooftop prop.
  const s=p.x<0?1:-1,X=s*(U-.699),Z=-.299*V
  const q=p.decks[s>0?2:0],Y=peak+(peak-eaves)*Z/V
  const chimney=element('item',X,Y+.637,Z,.383,1.483,.422,'brick',0x84563e,{frame:q,strength:.841,invisible:true})
  for(let i=0;i<10;i++){
    box('brick',X,Y-.041+.144*i,Z,.391,.138,.411,i%3?0x8e634c:0x744731,chimney)
    if(i===8||i===1)box('slate',X,Y+.129+.141*i,Z,.526,.078,.541,0x70604d,chimney)
  }
  box('slate',X,Y+1.343,Z,.259,.017,.297,0x332b24,chimney)
  for(let i of [-1,1])box('brick',X+.171*i,Y+1.465,Z,.057,.243,.34,0x976753,chimney)
  box('slate',X,Y+1.609,Z,.557,.096,.613,0x655846,chimney,.063)
}
export function roof33(k){
  if(k.market)terrace(k)
  else if(k.shop)bow(k)
  else cottage(k)
  const {p,U,V,element,box,draw,eaves,shop,market}=k
  for(const s of [-1,1]){
    const z=s*(V-.068)
    const q=element('beam',0,eaves-.131,z,p.w,.172,.173,shop?'steel':'oak',p.wood,{axis:0,side:s,strength:1.22})
    for(let j=0;j<=12;j++){
      const x=p.w*(j/12-.5)*.956
      if(market)box('slate',x,eaves-.068,z+s*.146,.263,.192,.451,0x968467,q)
      else box('oak',x,eaves-.174,z,.093,.109,.531,p.wood,q,.189*s)
    }
    if(!market)draw('tube','zinc',0,eaves-.294,z+s*.473,.067,p.w+.216,.067,0x6a5344,q,0,0,H)
  }
}
