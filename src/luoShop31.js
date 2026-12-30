import {tileRoof28} from './roofing28.js'
import {reedCourse29} from './straw29.js'
import {cutStone29} from './mason29.js'
import {beaten29} from './forecourt29.js'
import {faceStyle27} from './frontage27.js'
import {luoStock31} from './luoStock31.js'
const {PI,min,max,cos,sin,abs,ceil,hypot}=Math,H=PI*.5
const iron=0x5c534d,burnt=0x463830,tile=0x60625c,cream=0xd2cbb4
const trim={
  reed:0x795234,country:0x6a5135,wharf:0x5c5040,canal:0x35524b,
  book:0x542f22,broken:0x48362e
}
export function luoShop31(k){
  const {p,site,U,V,draw,box,element,rod,rad}=k
  const reed=p.face31==='reed',wharf=p.face31==='wharf',shop=p.place==='ruins'||p.place==='luodian'
  const field=p.place==='fields',canal=p.place==='canal',ruin=p.face31==='broken'
  if(reed)site.frost29??={value:0}
  const eaves=max(3.043,p.h-.17-min(1.412,V*(reed?.569:wharf?.307:.46)))
  const t=p.thickness=wharf?.21:field?.318:shop?.261:.294
  p.use=p.use31;p.wood=trim[p.face31];p.region27=wharf?'depot':ruin?'works':'waterlane31'
  p.material=wharf?'oak':ruin?'brick':'plaster'
  p.tint=wharf?0x937262:ruin?0x866450:field?0xc8b197:canal?0xe4dfcf:0xc3b7a1
  p.solidHeight29=eaves-.212;p.earth28=field&&!wharf;p.damaged=ruin
  const up=[]
  Object.assign(k,{reed,wharf,canal,field,shop,ruin,t,eaves,stone:cutStone29(),up})
  for(const axis of [0,1])for(const side of [-1,1])facade(k,axis,side)
  const [surface,tone]=faceStyle27(p,0,p.material,p.tint)
  const over=shop?.331:reed?.644:canal?.592:.487
  const edge=U-t*.5
  const beams=U<2.795?[-edge+.11,.16,edge-.11]:[-edge+.133,-1.046,1.046,edge-.133]
  tileRoof28({...k,gable28:(q,...a)=>box(surface,...a,tone,q)},
    {eaves,over,cap:.089,n:p.w<5.17?2:3,wall:t,beams,wood:p.wood,paint:reed?0x8d6b42:shop?0x534b41:0x4c514f,thatch29:reed?reedCourse29:null})
  p.clerestories.push(...up)
  const fall=(p.h-.163-eaves)/V
  for(const a of [-1,1]){
    const Z=a*(V-.075)
    const q=element('beam',0,eaves-.13,Z,p.w,.18,.184,'oak',p.wood,{axis:0,side:a,strength:1.134})
    const n=ceil(p.w/.334)
    for(let j=0;j<n;j++){
      const x=p.w*((j+.5)/n-.5)
      const cut=ruin&&j>2&&j<6&&a===p.entrance,len=cut?.145:over+.054
      const y0=eaves-.144,h=y0-len*fall
      rod(q,[x,y0,Z],[x,h,Z+len*a],.077,'oak',cut?burnt:p.wood)
      if(!cut){
        if(canal&&!wharf)draw('tube','slate',x,h+.145,Z+(len+.088)*a,.074,.142,.074,0x53544f,q,H)
        box('oak',x,h-.012,Z+(len+.004)*a,.086,.099,.027,0x976943,q)
      }
    }
    if(canal||shop){
      // Corbelled white fire walls step up in three sections at each
      // gable. Caps and crests follow the corresponding roof section.
      for(const s of [-1,1]){
        const board=p.decks[(a<0?0:p.decks.length/2)+(s<0?0:p.decks.length/2-1)]
        const n=3,X=s*(U-.069),width=V/n
        for(let j=0;j<n;j++){
          const z=a*(j+.5)*width,base=eaves+(n-j-1)*fall*width
          const Y=fall*width+(canal&&!wharf?.399:shop?.179:.107)
          if(ruin&&j===2&&s>0)continue
          box(wharf?'oak':'plaster',X,base+Y*.5,z,.191,Y,width+.019,wharf?p.wood:shop?0xa59480:cream,board)
          box('slate',X,base+Y,z,.288,.073,width+.073,tile,board)
          draw('tube','slate',X,base+Y+.069,z,.075,width+.109,.073,0x58564e,board,H)
          for(let l=0;l<ceil(width/.196);l++){
            const s0=a*(j*width+(l+.5)*width/ceil(width/.196))
            box('slate',X,base+Y+.022,s0,.327,.028,.124,0x796e60,board)
          }
        }
      }
    }
  }
  floor31(k)
  const X=shop?.273:-.247,Y=min(2.671,eaves-.454),Z=.143
  const lamp=element('lamp',X,Y,Z,.278,.358,.269,'zinc',iron,{ray:true,strength:.119,invisible:true})
  rod(lamp,[X,p.h-.388,Z],[X,Y+.174,Z],.009,'wire',iron,true)
  if(field){
    draw('conic','zinc',X,Y+.09,Z,.176,.119,.179,0x654b2e,lamp)
    draw('rim','zinc',X,Y+.026,Z,.177,.177,.177,0x796a52,lamp,H)
    draw('round','glass',X,Y-.052,Z,.099,.144,.099,0xcfa982,lamp)
    draw('tube','steel',X,Y-.203,Z,.087,.076,.087,0xab874e,lamp)
  }else{
    for(let i=0;i<6;i++){
      const a=i*PI/3
      box('paper',X+.119*sin(a),Y,Z+.119*cos(a),.132,.312,.013,canal?0xc69963:0xcd955c,lamp,0,a)
      rod(lamp,[X+.134*sin(a+.5236),Y-.166,Z+.134*cos(a+.5236)],[X+.134*sin(a+.5236),Y+.168,Z+.134*cos(a+.5236)],.012,'oak',p.wood)
    }
    for(const a of [-1,1])draw('tube','oak',X,Y+.171*a,Z,.16,.039,.16,p.wood,lamp)
  }
  draw('round','shine',X,Y-(field?.065:.18),Z,.055,.063,.055,0xe49952,lamp)
  site.lamps.push({part:lamp,x:p.x+X,y:Y-.126,z:p.z+Z,p,level:0,power:ruin?.978:canal?1.626:1.366})
  luoStock31(k)
}
function floor31(k){
  const {p,U,V,field,canal,wharf,stone,shop,ruin,box,draw,rad}=k
  // The two outer sheds sit on the former raised rice bed. A solid
  // sleeper at each end hides its existing mud lip beneath the planks.
  const bed=field&&p.z< -24
  box(field?beaten29():'floor',0,wharf?-.027:-.018,0,p.w+.014,.112,p.d+.012,field?0xcdb393:0x8e816e,null)
  if(bed)for(const s of [-1,1]){
    box('oak',0,.084,(V-.456)*s,p.w-.031,.114,.921,0x916a49,null)
    for(let j=-1;j<=1;j++)box('oak',0,.132,(V-.451+j*.29)*s,p.w-.174,.032,.276,p.wood,null)
    box('oak',(U-.331)*s,.081,0,.645,.119,p.d-.96,0x7f5836,null)
  }
  if(field)return
  if(wharf){
    const n=ceil(p.d/.271)
    for(let j=0;j<n;j++){
      const z=p.d*((j+.5)/n-.5)
      box('oak',0,.012,z,p.w-.231,.052,p.d/n-.008,j%4?0x88694a:0x795839,null)
      for(let a of [-1,1])draw('tube','steel',a*(U-.386),.043,z,.012,.009,.012,iron,null)
    }
    return
  }
  const count=ceil(p.d/.597),step=p.d/count
  for(let i=0;i<count;i++){
    const z=(i+.5-count*.5)*step
    for(const a of [-1,1]){
      const c=[0xac9982,0x938674,0x958b7e,0x9c9185][~~(4*rad())]
      if(!ruin||i%4||a<0)box(stone,a*.369,.017,z,.723,.047,step-.013,c,null)
      if(shop){
        const ends=i%2?.35:.69
        box('ceramic',a*.788,.039,z,.063,.016,step-.005,0x4b605f,null)
        box('ceramic',a*.857,.039,z,.046,.017,step-.005,0xaa9063,null)
        if(i%2)box('ceramic',a*.37,.04,z,ends,.022,.021,0x725840,null)
      }
    }
  }
}
function facade(k,axis,side){
  const {p,site,U,V,t,eaves,field,shop,wharf,ruin,canal,stone,up,rad,element,box,draw,rod,sign,glass}=k
  const span=axis?V-t:U,edge=(axis?U:V)-t*.5,F=t*.5
  const at=(u,h,v=0)=>axis?[side*(edge+v),h,u]:[u,h,side*(edge+v)]
  const dims=(w,h,d)=>axis?[d,h,w]:[w,h,d]
  const yaw=axis?side*H:side<0?PI:0
  const lay=(q,m,u,h,v,w,H,d,c)=>box(m,...at(u,h,v),...dims(w,H,d),c,q)
  const rail=(q,u,h,v,w,H,d,c=p.wood)=>lay(q,'oak',u,h,v,w,H,d,c)
  function block(start,end,low,high,kind='post'){
    const w=end-start,h=high-low,u=(end+start)*.5,m=(low+high)*.5,bearing=kind==='post'
    if(w<=.006||h<=.001)return
    const q=element('panel',...at(u,m),...dims(w,h,t),p.material,p.tint,
      {axis,side,bearing,wallType:kind,strength:bearing?(wharf?.871:1.146):.725})
    p.panels.push(q)
    if(!low){
      const base=wharf?.254:canal?.674:shop?.523:.348
      lay(q,stone,u,base*.5,0,w,base,t+.062,canal?0x8a8376:0x927962)
      const c=ceil(w/.527)
      for(let a=0;a<(canal?3:2);a++){
        const n=c+a%2
        for(let j=0;j<n;j++){
          const y=base*(a+.5)/(canal?3:2)
          lay(q,stone,start+(j+.5)*w/n,y,F+.037,w/n-.008,base/(canal?3:2)-.011,.044,
            [0x8b8172,0x71665a,0x988d7e,0x80756d][~~(rad()*4)])
        }
      }
      lay(q,'slate',u,base+.029,.01,w,.063,t+.117,0xafa28f)
    }
    if(bearing){
      p.bearings.push(q)
      const post=min(.174,w*.723)
      if(!shop){
        rail(q,u,m,-F-.031,post,h,.093)
        if(!field||wharf)rail(q,u,m,F+.031,post,h,.099)
      }else{
        const pillar=min(w,.322)
        lay(q,stone,u,m,F+.025,pillar,h,.127,ruin?0x8f7660:0xa9957c)
        for(let j=0;j<6;j++)lay(q,'slate',u,.44+j*.38,F+.095,pillar+.028,.032,.049,tile)
        for(let j=0;j<3;j++)lay(q,stone,u,eaves-.355+j*.114,F+.072,pillar+.076*j,.113,.162+j*.036,0xa59279)
      }
    }
    if(high===eaves){
      rail(q,u,high-.064,.022,w,.128,t+.159)
      if(shop)lay(q,'brick',u,high-.151,F+.083,w,.078,.199,0x73533a)
    }
    return q
  }
  const light=[],doorW=!axis?(wharf?1.912:shop?1.687:1.534):1.391
  // The gable-side service door opens onto the lanes, while both ends
  // stay accessible to a bearer or a cart. Short rooms keep a blank gable.
  const entry=!axis||span>2.594&&(side===p.entrance||p.w>6.884)
  if(entry)light.push([0,doorW,true])
  if(axis&&!entry&&field)light.push([side*.421,1.277,false])
  else if(!entry&&span<2.122)light.push([0,1.363,false])
  else{
    const a=entry?.5*doorW+.297:.179,L=span-a-.24,n=L>2.204?2:1
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const w=L/n-(n===1?.013:.189)
      if(w>.533)light.push([s*(a+L*(j+.5)/n),w,false])
    }
  }
  let cursor=-span
  for(const [u,w,door]of light.sort((a,b)=>a[0]-b[0])){
    const l=u-w*.5,r=u+w*.5
    const lo=door?0:shop?.877:wharf?.97:1.053,hi=door?min(2.491,eaves-.558):min(2.404,eaves-.47)
    const h=hi-lo,y=lo+h*.5
    block(cursor,l,0,eaves)
    const sill=block(l,r,0,lo,'sill'),head=block(l,r,hi,eaves,'lintel')
    const [X,Y,Z]=p.toWorld(...at(u,y))
    const opening={p,axis,side,x:X,y:Y,z:Z,dx:axis?side:0,dz:axis?0:side,low:lo,high:hi,width:w,door,level:0}
    p.apertures.push(opening);site.portals.push(opening)
    cursor=r
    for(const s of [-1,1])rail(head,u+s*(w*.5-.026),y,.001,.066,h+.046,t+.058)
    rail(head,u,hi-.031,.01,w+.135,.074,t+.087)
    if(door){
      p.doors.push(opening)
      if(!axis)sign(head,p.name,...at(u,hi+.201,F+.104),yaw,min(2.146,p.name.length*.411),.339,p.wood)
      lay(null,stone,u,.019,0,w+.047,.065,.614,0xa89781)
      if(wharf){
        // A pinned-up reed screen. The exposed rolls and ties remain
        // associated with the header when a shell removes the entrance.
        for(let j=0;j<4;j++)draw('tube','oak',...at(u,hi-.071-j*.037,F+.091),.021,w,.021,j%2?0xaa8559:0x7f5831,head,0,yaw,H)
        for(const a of [-1,1])lay(head,'wire',u+a*w*.317,hi-.045,F+.122,.014,.289,.028,0xbba679)
      }else for(const s of [-1,1]){
        const x=u+s*(w*.5+.152)
        const q=element('leaf',...at(x,1.19,F+.146),...dims(.212,2.227,.091),'oak',p.wood,
          {axis,side,frame:head,invisible:true,strength:.574})
        for(let j=-1;j<=1;j++)rail(q,x+j*.071,1.19,F+.122,.066,2.238,.072,j===0?0x704734:p.wood)
        for(const a of [.214,1.216,2.123]){
          lay(q,'zinc',x,a,F+.171,.229,.081,.035,iron)
          for(const b of [-1,1])lay(q,'steel',x+b*.073,a,F+.199,.019,.021,.019,0xa1845c)
        }
        draw('rim','zinc',...at(x,1.157,F+.231),.041,.069,.041,0xad8b5e,q,0,yaw)
      }
      continue
    }
    lay(sill,stone,u,lo+.017,.038,w+.131,.099,t+.178,0xb2a189)
    const torn=ruin&&(side===1&&u>0||axis&&u<0)
    const bars=ceil(w/.247)
    if(torn){
      for(const s of [-1,1]){
        const x=u+.278*w*s
        rod(sill,at(x,lo+.022),at(x+.213*s,lo+.382),.053,'oak',burnt)
        rod(head,at(x,hi),at(x-.169*s,hi-.168-.203*rad()),.048,'oak',burnt)
      }
      for(let j=0;j<7;j++)draw('chip','slate',...at(l+w*(j+.5)/7,lo+.087,.08),.037,.016,.056,0xa79b89,sill,.08,j,.113)
      continue
    }
    if(field||wharf){
      const trim=wharf?0x614731:0x845336
      for(let j=1;j<bars;j++)rail(head,l+j*w/bars,y,.015,.047,h,.061,trim)
      for(const s of [-1,1])rail(head,u,y+h*.246*s,.046,w,.049,.066,trim)
      if(field){
        for(let j=0;j<6;j++)rail(head,u,hi-.088-.063*j,F+.073,w-.049,.058,.026,j%3?0xb28a53:0x936c43)
        for(const s of [-1,1])lay(head,'wire',u+w*.321*s,hi-.238,F+.093,.019,.426,.022,0x997453)
      }
    }else{
      const y0=hi-.461
      rail(head,u,y0,.04,w,.068,.071)
      if(!ruin||u<0){
        const glassTop=glass(head,...at(u,(hi+y0)*.5,-.048),...dims(w-.084,hi-y0-.083,.016),axis)
        up.push(glassTop)
      }
      if(shop){
        for(let j=1;j<bars;j++)rail(head,l+j*w/bars,y0+.193,.012,.022,.432,.042)
        for(const s of [-1,1])rail(sill,u+s*.311*w,(y0+lo)*.5,.011,.044,y0-lo,.044)
        rail(sill,u,lo+.23,.026,w,.029,.039)
      }else{
        // Half-lapped diamonds sit above an open serving hatch.
        for(let j=0;j<bars;j++){
          const x=l+(j+.5)*w/bars
          for(const s of [-1,1])rod(head,at(x-s*w*.5/bars,y0+.04),at(x+s*w*.5/bars,hi-.038),.024,'oak',p.wood)
        }
        rail(sill,u,lo+.256,.017,w,.033,.051)
        for(let j=0;j<bars;j++)rail(sill,l+(j+.5)*w/bars,lo+.134,.014,.028,.225,.058)
      }
    }
  }
  block(cursor,span,0,eaves)
}
