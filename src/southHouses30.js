import {faceStyle27} from './frontage27.js'
import {beaten29} from './forecourt29.js'
import {cutStone29} from './mason29.js'
import {tileRoof28} from './roofing28.js'
import {fitOut30} from './southGoods30.js'

const {abs,min,ceil,PI}=Math,H=PI*.5
const oak=0x734727,dark=0x463228,stone=0x988a78
const styles={
  hull:[0x583825,0xa57a49,0x6e6b63], dry:[0x414943,0x70816f,0x535352],
  sound:[0x4a4345,0x6c7a73,0x6a6961], ferry:[0x533c28,0xae623e,0x665e55],
  levee:[0x562b1d,0x96513e,0x484849], kettle:[0x61432a,0x8e6d40,0x4e5056],
  chemist:[0x4d241b,0x864832,0x515658], lines:[0x554238,0x856347,0x717263],
  wick:[0x654331,0x93533b,0x6e6156], dye:[0x34444a,0x436271,0x555758]
}
export function southHouse30(k){
  const {p,U,V,rad,box,draw}=k
  const wood=p.finish30==='board',lime=p.finish30==='lime'
  const t=p.thickness=k.t=wood?.202:lime?.283:.257
  p.material=wood?'oak':lime?'plaster':'brick'
  p.region27=wood?'depot':lime?'white30':'fort'
  p.tint=wood?0x9e805f:lime?0xe4ddc9:0xad9e83
  const [trim,paint,tile]=styles[p.trade]
  p.wood=trim
  const [front,tone]=faceStyle27(p,0,p.material,p.tint)
  const fall=min(wood?.42*V:.47*V,p.h-3.307)
  const eaves=p.h-.163-fall
  p.solidHeight29=eaves-.182
  Object.assign(k,{wood,lime,trim,paint,tile,front,tone,eaves,rock:cutStone29()})
  for(const axis of [0,1])for(const side of [-1,1])face30(k,axis,side)
  const beams=U>4.3?[-U+.261,-U*.44,U*.44,U-.261]:[-U+.271,0,U-.271]
  tileRoof28({...k,gable28:(q,...a)=>box(front,...a,tone,q)},
    {eaves,wall:t,paint:tile,wood:trim,over:wood?.741:.588,cap:.137,n:U>5?5:U>4?4:3,beams})
  const Y=p.h-.141
  for(const s of [-1,1]){
    const Z=s*(V-.072)
    const q=k.element('beam',0,eaves-.119,Z,p.w+.033,.221,.18,'oak',trim,{axis:0,side:s,strength:1.359})
    // The exposed rafter tails sit on stepped timber brackets, not a
    // floating band under the eaves. The brackets belong to the beam.
    const n=ceil(p.w/.887)
    for(let j=0;j<=n;j++){
      const x=(p.w-.316)*(j/n-.5)
      for(let l=0;l<3;l++)box('oak',x,eaves-.423+l*.107,Z+s*l*.095,.125+l*.034,.109,.376+l*.121,l===1?paint:trim,q)
      box('oak',x,eaves-.205,Z+s*.277,.427,.071,.233,paint,q)
      draw('tube','zinc',x,eaves-.305,Z+s*.355,.021,.051,.021,0xb19561,q,H)
    }
    if(wood)continue
    // The end steps turn up above the pan tiles. Split them by slope,
    // anchoring the masonry to the matching end leaf so it falls with it.
    for(const a of [-1,1]){
      const X=s*(U-.047),n=lime?3:2
      const leaf=p.decks.filter(q=>q.z*a>0).sort((u,v)=>s*(v.x-u.x))[0]
      for(let j=0;j<n;j++){
        const length=V/n,z=a*length*(j+.5),crown=Y+.276-fall*j/n
        const h=fall/n+.329
        const step=k.element('item',X,crown-h*.5+.091,z,.301,h+.183,length+.001,p.material,p.tint,
          {frame:leaf,invisible:true,strength:.649})
        box(front,X,crown-h*.5,z,.301,h,length+.001,tone,step)
        box('slate',X,crown+.028,z,.341,.093,length+.14,0x988e80,step)
        box('slate',X,crown+.099,z,.432,.067,length+.176,0x827965,step)
        const count=ceil(length/.188)
        for(let r=0;r<count;r++){
          const u=z+((r+.5)/count-.5)*length
          draw('tube','slate',X,crown+.135,u,length/count*.478,.469,.058,0xa39a8f,step,0,0,H)
        }
        box('slate',X,crown+.205,z+.5*a*length,.283,.177,.242,0x7c786f,step)
      }
    }
  }
  box(beaten29(),0,-.036,0,p.w+.092,.112,p.d+.063,wood?0xb99372:0xd6b99a,null)
  const rows=ceil(p.d/.555)
  for(let j=0;j<rows;j++){
    const z=p.d*((j+.5)/rows-.5)
    if(wood){
      const n=ceil(p.w/1.79)
      for(let b=0;b<2;b++)for(let i=0;i<n;i++){
        const x=p.w*((i+.5)/n-.5)
        box('oak',x,.021,z+(b-.5)*p.d/rows*.5,p.w/n-.009,.032,p.d/rows*.5-.009,
          [0x8d6e54,0x997354,0x936d4e,0x836453][~~(rad()*4)],null)
      }
    }else{
      const n=lime?ceil((p.w-.412)/1.012):2,w=lime?p.w-.412:1.849
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        box(k.rock,x,.021,z,w/n-.013,.036,p.d/rows-.013,
          [0x8a857d,0x9c8e7b,0xb3a58f,0x9e9284,0x837966][~~(rad()*5)],null)
      }
    }
  }
  fitOut30(k)
}

function face30(k,axis,s){
  const {site,p,U,V,wood,lime,trim,paint,t,eaves,rock,element,box,draw,rod,sign,glass,rad}=k
  const edge=axis?V-t:U,plane=(axis?U:V)-.5*t
  const yaw=axis?s*H:s<0?PI:0
  const at=(x,y,d=0)=>axis?[s*(plane+d),y,x]:[x,y,s*(plane+d)]
  const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
  const slab=(part,m,x,y,offset,w,h,d,tone)=>box(m,...at(x,y,offset),...size(w,h,d),tone,part)
  function panel(l,r,b,h,kind='post'){
    const w=r-l,x=(l+r)*.5,y=(h+b)*.5
    if(w<.016||h-b<.01)return
    const foot=kind==='post'
    const q=element('panel',...at(x,y),...size(w,h-b,t),p.material,p.tint,
      {axis,side:s,wallType:kind,bearing:foot,strength:(foot?1.111:.74)*(wood?.763:1)})
    p.panels.push(q)
    if(foot){
      p.bearings.push(q)
      const beam=min(w-.016,.173)
      slab(q,'oak',x,y,-t*.5,beam,h-b,.092,trim)
      if(!lime){
        slab(q,'oak',x,y,t*.5,beam,h-b,.136,trim)
        for(const high of [.53,h-.553]){
          slab(q,'zinc',x,high,t*.5+.064,beam+.031,.079,.041,0x98755b)
          for(const side of [-1,1])slab(q,'steel',x+side*beam*.349,high,t*.5+.092,.019,.018,.021,0x928574)
        }
      }
      if(wood){
        const n=ceil(w/.262)
        for(let i=1;i<n;i++)slab(q,'oak',l+i*w/n,y+.13,t*.5,.031,h-b-.271,.027,0xa17b5c)
        slab(q,'oak',x,.765,-t*.5-.016,w,.121,.081,oak)
      }
    }
    if(b===0){
      const n=ceil(w/.521)
      const height=wood?.231:.387
      slab(q,rock,x,height*.5,0,w,height,t+.071,stone)
      for(let j=0;j<(wood?1:2);j++)for(let i=0;i<n+j;i++){
        const X=l+(i+.5)*w/(n+j)
        slab(q,rock,X,(j+.5)*(wood?height:height*.5),t*.5+.054,w/(n+j)-.013,
          (wood?height:height*.5)-.009,.052,[0x8e8174,0x877d71,0x948173,0xb09d87][~~(rad()*4)])
      }
      slab(q,wood?'oak':'slate',x,height+.043,.016,w,.092,t+.13,wood?trim:0x998e7d)
      if(!axis&&foot&&abs(x)+w*.5>U-.01){
        // Return the stone plinth around the corner, where the other
        // side terminates against the inner face of the front pier.
        const X=Math.sign(x)*(U-t*.5)
        for(let j=0;j<2;j++)slab(q,rock,X,height*(j+.5)*.5,.014,t+.182,height*.5-.006,t+.178,j?0x938371:0x897867)
        slab(q,'slate',X,height+.043,.016,t+.218,.093,t+.201,0x938674)
      }
    }
    if(h===eaves)slab(q,'oak',x,h-.095,0,w,.151,t+.108,trim)
    return q
  }
  const cuts=[]
  const isSide=axis&&(
    p.trade==='sound'||p.trade==='levee'||p.trade==='ferry'&&s<0||p.trade==='hull'&&s>0||
    p.trade==='dry'||p.trade==='wick'&&s>0||p.trade==='dye'&&s<0)
  if(!axis||isSide){
    const width=axis?1.486:p.trade==='hull'||p.trade==='ferry'?2.039:1.667
    cuts.push([0,width,true])
    if(edge>2.474)for(const side of [-1,1]){
      const count=edge>4.615?2:1
      const span=(edge-width*.5)/count
      for(let i=0;i<count;i++)cuts.push([side*(width*.5+span*(.5+i)),min(1.607,span*.613),false])
    }
  }else{
    const n=edge>3.221?3:2
    for(let i=0;i<n;i++)cuts.push([edge*(2*(i+.5)/n-1),min(1.754,edge*1.12/n),false])
  }
  let last=-edge
  for(const [x,w,door] of cuts.sort((a,b)=>a[0]-b[0])){
    const highLight=!door&&axis&&(x*s>0||abs(x)<.02)&&p.trade!=='hull'&&p.trade!=='ferry'
    const lo=door?0:highLight?1.756:wood?1.138:.954
    const hi=door?min(2.505,eaves-.767):highLight?eaves-.459:min(eaves-.523,wood?2.526:2.268)
    const y=(lo+hi)*.5,l=x-w*.5,r=x+w*.5
    panel(last,l,0,eaves)
    const head=panel(l,r,hi,eaves,'lintel')
    const sill=panel(l,r,0,lo,'sill')
    last=r
    const [X,Y,Z]=p.toWorld(...at(x,y))
    const aperture={x:X,y:Y,z:Z,p,axis,side:s,dx:axis?s:0,dz:axis?0:s,width:w,low:lo,high:hi,door,level:0}
    site.portals.push(aperture);p.apertures.push(aperture)
    slab(head,'oak',x,hi,.011,w+.183,.111,t+.129,trim)
    for(const side of [-1,1]){
      slab(head,'oak',x+side*.5*w,y,.011,.098,hi-lo+.066,t+.127,trim)
      slab(head,'oak',x+side*(.5*w+.017),y,.5*t+.102,.039,hi-lo+.087,.057,paint)
    }
    if(door){
      p.doors.push(aperture)
      slab(null,rock,x,.018,.092,w+.085,.061,.898,stone)
      for(const a of [-1,1]){
        // Folded plank shutters. Two pivot leaves stow on the reveals.
        const W=min(.228,(edge-w*.5)*.151),X=x+a*(w*.5+W*.5+.063),d=.5*t+.14
        const leaf=element('leaf',...at(X,hi*.495,d),...size(W,hi-.133,.111),'oak',paint,
          {axis,side:s,frame:head,invisible:true,strength:.557})
        slab(leaf,'oak',X,hi*.495,d,W,hi-.133,.104,trim)
        for(let i=-1;i<=1;i++)slab(leaf,'oak',X+i*W*.333,hi*.477,d+.058,W*.312,hi-.209,.027,i?paint:oak)
        for(const h of [.278,1.01,hi-.237]){
          slab(leaf,'oak',X,h,d+.093,W+.023,.077,.041,dark)
          for(const i of [-1,1])slab(leaf,'zinc',X+i*W*.336,h,d+.121,.021,.021,.016,0xb99d71)
        }
        draw('rim','steel',...at(X,1.091,d+.128),.048,.073,.048,0xb08c66,leaf,0,yaw)
      }
      if(!axis||p.trade==='ferry'||p.trade==='levee'){
        const B=hi+.32,D=.5*t+.136
        const width=min(w+.022,1.798)
        slab(head,'oak',x,B,D-.061,width+.212,.538,.151,trim)
        for(const a of [-1,1])slab(head,'oak',x,B+a*.223,D+.04,width+.201,.049,.052,paint)
        sign(head,p.name,...at(x,B,D+.043),yaw,width,.39,dark)
      }
      continue
    }
    slab(sill,'oak',x,lo,.025,w+.134,.118,t+.179,trim)
    const span=w-.106
    // The fretwork leaves the central shooting aperture unobstructed.
    const n=ceil(span/.325),pitch=span/n
    const offset=wood?.047:-.017
    for(const h of [lo+.199,hi-.309,hi-.066])slab(head,'oak',x,h,offset,span,.039,.053,trim)
    for(let j=0;j<n;j++){
      const u=x+(j+.5-n*.5)*pitch
      if(j)slab(head,'oak',u-pitch*.5,y,offset,.032,hi-lo,.05,trim)
      if(wood)continue
      for(const side of [-1,1])for(const a of [-1,1]){
        rod(head,at(u,hi-.185+.108*side,offset),at(u+a*pitch*.413,hi-.185,offset),.022,'oak',paint)
      }
    }
    if(highLight||!wood)aperture.pane=glass(head,...at(x,y,-.068),...size(span,hi-lo-.113,.014),axis)
    else if(s>0||axis){
      const L=.218+.331*rad()
      for(let j=0;j<9;j++)slab(head,'oak',x,hi-.055-L*(j+.5)/9,t*.5+.071,span,L/9-.006,.041,j%3?0xb29567:0x92734f)
      for(const a of [-1,1])slab(head,'jute',x+a*span*.325,hi-L*.5-.057,t*.5+.098,.013,L+.088,.016,0x907759)
      slab(head,'oak',x,hi-.067-L,t*.5+.083,span+.033,.044,.072,oak)
    }
  }
  panel(last,edge,0,eaves)
}
