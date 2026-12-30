import {faceStyle27} from './frontage27.js'
import {tileRoof28} from './roofing28.js'
import {cutStone29} from './mason29.js'
import {beaten29} from './forecourt29.js'
import {furnishTai30} from './taiTrade30.js'

const {ceil,min,max,PI,sin,cos,abs,sqrt}=Math,H=PI/2
const ash=0x57534b,iron=0x594d41,sandstone=0xb5a58a
const trims={
  fire:[0x673e26,0x805132,0x855535,0x70442c],
  river:[0x394e48,0x6f553e,0x44515a,0x315650],
  house:[0x703c2b,0x573427,0x773529,0x5a4940],
  shop:[0x7c3d2c,0x485351,0x77422c,0x834533]
}
// Three ways in and out of the larger yards. Smaller street booths have
// a straight passage and a pair of side windows overlooking the next yard.
export function taiHall30(k){
  const {site,p,U,V,box,draw,element,rod,rad}=k
  const fire=p.facade30==='fire',river=p.facade30==='river',house=p.facade30==='house'
  const t=k.t=p.thickness=river?.236:house?.306:.29
  const eaves=p.h-.163-min((fire?.434:river?.33:.416)*V,1.453)
  p.region27=fire?'works':river?'depot':house?'house':'lane'
  p.material=fire?'brick':river?'oak':house?'plaster':'brick'
  p.tint=house?[0xd1c4ab,0xcebea5,0xd8cbb6,0xd7c9ad][p.index%4]:fire?0x945939:river?0x7a523a:0x92826b
  p.wood=trims[p.facade30][(p.hash>>>5)%4]
  p.solidHeight29=eaves-.13
  const stone=cutStone29()
  Object.assign(k,{fire,river,house,eaves,stone})
  const upper=p.clerestories30=[]
  for(const axis of [0,1])for(const side of [-1,1])elevation(k,axis,side)
  const [surface,tone]=faceStyle27(p,0,p.material,p.tint)
  const over=river?.768:fire?.513:.605
  const beams=U>4?[-U+.284,-1.303,1.303,U-.284]:[-U+.292,0,U-.292]
  tileRoof28({...k,gable28:(q,...args)=>box(surface,...args,tone,q)},
    {eaves,over,cap:.127,n:U>4.16?4:3,wall:t,beams,wood:p.wood,paint:fire?0x685747:river?0x6b695f:0x555556})
  p.clerestories.push(...upper)
  for(const s of [-1,1]){
    const z=s*(V-.066),height=eaves-.12
    const beam=element('beam',0,height,z,p.w+.043,.192,.183,'oak',p.wood,{axis:0,side:s,strength:1.143})
    const count=ceil(p.w/.551),fall=(p.h-.163-eaves)/V
    for(let j=0;j<=count;j++){
      const x=(j/count-.5)*(p.w-.186)
      const y0=eaves-.16
      rod(beam,[x,y0,z],[x,y0-fall*over,s*(V+over-.049)],.071,'oak',p.wood)
      box('oak',x,y0-fall*over,s*(V+over-.039),.104,.095,.027,j%2?0xb78554:0x93623b,beam)
      if(!fire&&j%3===0){
        for(let i=0;i<3;i++)box('oak',x,height-.206+.086*i,z+s*(.083+i*.057),.194+.117*i,.088,.231+.09*i,i===1?0x876043:p.wood,beam)
      }
    }
    if(!fire&&!river){
      // The end tiles are stepped above the fire walls, never floating
      // after a roof leaf gives way. Their owner is the adjoining leaf.
      const q=s<0?p.decks[p.decks.length/2]:p.decks.at(-1)
      const x=s*(U-.127)
      for(let j=0;j<4;j++){
        const z=.157*j
        box('slate',x+s*.046*j,p.h+.091+.063*j,0,.371-.038*j,.118,.453-z*.21,0x766557,q,0,0,s*.105)
      }
      draw('round','slate',x+s*.155,p.h+.367,0,.084,.109,.092,ash,q)
    }
  }
  box(fire?beaten29():'floor',0,-.022,0,p.w+.03,.087,p.d+.041,fire?0xccaa89:0xa18e73,null)
  const n=ceil(p.d/(fire?.556:.428)),width=river?1.936:fire?1.194:1.317
  for(let i=0;i<n;i++){
    const z=p.d*((i+.5)/n-.5)
    if(river){
      box('oak',0,.025,z,width,.023,p.d/n-.006,i%3?0x886b50:0x906f4a,null)
      for(const a of [-1,1])draw('tube','zinc',a*.82,.037,z,.016,.01,.016,iron,null)
    }else{
      if(fire&&i%5===2)continue
      for(const a of [-1,1])box(stone,a*width*.25,.021+.002*rad(),z,width*.5-.006,.031,p.d/n-.007,
        [0x8f8274,0x887767,0x9c8a7a,0xa4937e][~~(rad()*4)],null)
    }
  }
  const x=fire?-.42:.193,z=river?-.188:.137,y=min(eaves-.359,2.621)
  const lamp=element('lamp',x,y,z,.222,.367,.215,'zinc',iron,{strength:.132,ray:true,invisible:true})
  rod(lamp,[x,p.h-.34,z],[x,y+.227,z],.011,'wire',iron,true)
  k.attach(lamp,'oilbox29',x,y-.154,z,rad()*.34,.71,0xffddab)
  draw('round','shine',x,y+.007,z,.067,.085,.067,0xf8bd76,lamp)
  site.lamps.push({part:lamp,x:p.x+x,y,z:p.z+z,p,level:0,power:fire?1.15:1.451})
  furnishTai30(k)
}

function elevation(k,axis,side){
  const {site,p,U,V,fire,river,house,t,stone,eaves,draw,box,element,glass,sign,rod,rad}=k
  const A=axis?V-t:U,B=(axis?U:V)-t*.5
  const at=(u,y,r=0)=>axis?[side*(B+r),y,u]:[u,y,side*(B+r)]
  const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
  const face=axis?side*H:side>0?0:PI
  const slab=(q,m,u,y,r,w,h,d,c)=>box(m,...at(u,y,r),...size(w,h,d),c,q)
  const trim=(q,...a)=>slab(q,'oak',...a)
  const back=t*.5
  const pier=(l,r,a,b,style='post')=>{
    const w=r-l,y=.5*(a+b),u=.5*(l+r),load=style==='post'
    if(w<.02||b-a<.02)return
    const q=element('panel',...at(u,y),...size(w,b-a,t),p.material,p.tint,
      {axis,side,bearing:load,wallType:style,strength:(load?1.21:.802)*(river?.754:1)})
    p.panels.push(q)
    if(load){
      p.bearings.push(q)
      if(fire){
        const W=min(w-.011,.363)
        slab(q,'brick',u,y,back,W,b-a,.146,0x894e34)
        for(let i=0;i<4;i++)slab(q,'brick',u,b-.062-.137*i,back+.035,W+.206-.055*i,.132,.238-.027*i,i%2?0x7e492f:0x9c6347)
      }else{
        const width=min(w*.755,river?.153:.138)
        trim(q,u,y,back+.025,width,b-a,width,p.wood)
        trim(q,u,y,-back,width,b-a,.097,p.wood)
        for(const h of [.451,b-.321]){
          slab(q,'zinc',u,h,back+.04,width+.038,.069,width+.031,iron)
          for(const j of [-1,1])slab(q,'zinc',u+j*width*.297,h,back+width*.5+.059,.017,.017,.019,0x917751)
        }
      }
    }
    if(a===0){
      const h=river?.447:fire?.241:.338
      slab(q,stone,u,h*.5,0,w,h,t+.066,0x74685c)
      const count=ceil(w/.517)
      for(let j=0;j<count;j++)slab(q,stone,l+w/count*(.5+j),h*.483,back+.043,w/count-.012,h-.02,.043,
        [0x938577,0xb4a18c,0x908371,0x887b68][~~(4*rad())])
      slab(q,stone,u,h+.039,0,w,.076,t+.115,0xa3927a)
    }
    if(b===eaves)slab(q,fire?'brick':'oak',u,b-.047,.029,w,.117,t+.136,fire?0x8c573b:p.wood)
    return q
  }
  const cuts=[]
  const doors=!axis||p.cross30&&(side===p.entrance||p.cross30===2)
  if(doors)cuts.push([0,axis?1.383:river?1.9:fire?1.728:1.519,true])
  if(!doors&&A<2.458)cuts.push([0,min(A*.98,1.478),false])
  else{
    const L=doors?cuts[0][1]*.5+.382:.209
    const W=min(1.543,A-L-.294)
    if(W>.546)for(const s of [-1,1])cuts.push([s*(L+(A-L)*.45),W,false])
  }
  let cursor=-A
  for(const [u,w,door]of cuts.sort((a,b)=>a[0]-b[0])){
    const lo=door?0:fire?1.164:river?1.059:.882
    const hi=door?min(eaves-.561,river?2.573:2.291):min(eaves-.512,fire?2.152:2.316)
    const y=.5*(lo+hi),l=u-w*.5,r=u+w*.5
    pier(cursor,l,0,eaves)
    const sill=pier(l,r,0,lo,'sill'),head=pier(l,r,hi,eaves,'lintel')
    cursor=r
    const [X,Y,Z]=p.toWorld(...at(u,y))
    const portal={p,axis,side,x:X,y:Y,z:Z,dx:axis?side:0,dz:axis?0:side,low:lo,high:hi,width:w,door,level:0}
    p.apertures.push(portal);site.portals.push(portal)
    const tint=p.wood
    for(const a of [-1,1])trim(head,u+a*.493*w,y,.014,.079,hi-lo+.064,t+.081,tint)
    trim(head,u,hi-.029,.016,w+.137,.093,t+.139,tint)
    if(door){
      p.doors.push(portal)
      if(!axis)sign(head,p.name,...at(u,hi+.263,back+.147),face,min(w+.452,p.name.length*.46),.364,tint)
      slab(null,stone,u,.022,.027,w+.108,.058,.671,sandstone)
      // The rose-headed nails and loose ring handles are on the folded
      // leaves, so splintering a leaf also takes its hinges and pull away.
      for(const a of [-1,1]){
        const width=river?.281:.252,x=u+a*(.5*w+.049+width*.5),r=back+.151
        const leaf=element('leaf',...at(x,y,r),...size(width,hi-.138,.083),'oak',tint,
          {axis,side,frame:head,invisible:true,strength:.575})
        for(let j=-1;j<=1;j++)trim(leaf,x+j*width/3,y,r,width*.319,hi-.134,.078,j===1?0x734b33:tint)
        for(const h of [.273,1.19,hi-.279]){
          slab(leaf,'zinc',x,h,r+.043,width+.032,.087,.023,iron)
          for(let i=-1;i<=1;i++)draw('tube','steel',...at(x+i*width*.342,h,r+.062),.013,.016,.013,0xb18b54,leaf,H,face)
        }
        draw('rim','steel',...at(x,1.133,r+.091),.046,.067,.057,0xa0805a,leaf,0,face)
      }
    }else{
      trim(sill,u,lo+.036,.013,w+.121,.084,t+.159,tint)
      // The upper light is a separate breakable pane. Low shutters are
      // folded already, keeping a useful firing slot across the sill.
      const top=hi-(fire?.283:.399)
      trim(head,u,top,0,w,.076,.083,tint)
      if(!river){
        const pane=glass(head,...at(u,(hi+top)*.5,-.051),...size(w-.079,hi-top-.067,.014),axis)
        p.clerestories30.push(pane)
      }
      if(fire){
        const count=ceil(w/.157)
        for(let j=0;j<count;j++)slab(head,'brick',l+w/count*(.5+j),hi+.141,back+.036,
          w/count-.009,.199+.078*sin(PI*(.5+j)/count),.085,j%3?0x945137:0x79472f)
        for(let j=1;j<4;j++)slab(head,'zinc',l+j*w/4,y,.018,.031,hi-lo,.043,iron)
      }else if(river){
        for(let j=0;j<6;j++){
          const h=hi-.088-j*.052
          trim(head,u,h,back+.032,w-.028,.047,.054,j%3?0xb3885e:0xa6794d)
        }
        for(const a of [-1,1])slab(head,'wire',u+w*.317*a,hi-.219,back+.061,.016,.367,.018,0x886840)
      }else{
        const n=ceil(w/.272),step=(w-.083)/n
        for(let j=0;j<n;j++){
          const x=u+step*(j-(n-1)*.5),m=(hi+top)*.5
          for(const f of [-1,1])for(const a of [-1,1])
            rod(head,at(x+f*step*.486,m,.024),at(x,m+a*(hi-top)*.397,.024),.024,'oak',tint)
        }
        if(!axis&&w>1.115){
          // A circular carved window with four spokes and inset corners.
          const m=(lo+top)*.5,R=min((top-lo)*.389,w*.342)
          draw('rim','oak',...at(u,m,.015),R,R,R,tint,head,0,face)
          for(let j=-3;j<=3;j++){
            const x=j*(w-.085)/8,d=sqrt(max(0,R*R-x*x))
            for(const a of [-1,1]){
              const h=(top-lo)*.5-d
              trim(head,u+x,m+a*(d+h*.5),.011,.027,h,.049,tint)
            }
          }
        }else{
          for(let j=-2;j<=2;j++)trim(head,u+j*w/6,(top+lo)*.5,.012,.029,top-lo,.047,tint)
          for(const f of [.225,.783])trim(head,u,lo+f*(top-lo),.022,w,.029,.057,tint)
        }
      }
    }
  }
  pier(cursor,A,0,eaves)
}
