import {roof33} from './liaoRoof33.js'
import {inventory33} from './liaoStock33.js'
import {cutStone29} from './mason29.js'
import {beaten29} from './forecourt29.js'
const {PI,sin,cos,max,min,abs,ceil}=Math,H=PI/2
const steel=0x54564e,bark=0x593a29,brass=0xb88b53
const walls={
  loam:['plaster',0xc3a986,0x744328,.344],
  reed:['plaster',0xbfac83,0x6e5233,.321],
  salt:['oak',0x957957,0x506054,.236],
  steel:['brick',0x8e6545,0x5a5446,.302],
  station:['brick',0x91725c,0x414b45,.322],
  city:['plaster',0xd1c3ac,0x315651,.29],
  mill:['brick',0x946a54,0x544d3f,.297]
}
export function liaoRoom33(k){
  const {p,site,box,draw,rod,element,U,V}=k
  const [material,tint,wood,t]=walls[p.face33]
  const market=p.face33==='city',shop=p.face33==='steel'||p.face33==='mill'
  const salt=p.face33==='salt',reed=p.face33==='reed',rail=p.face33==='station'
  const eaves=market?p.h-.146:max(3.157,p.h-.163-min(1.42,V*(shop?.274:.417)))
  Object.assign(p,{material,tint,wood,thickness:t,region27:shop?'works':salt?'depot':'liao33',solidHeight29:eaves-.157,
    earth28:reed||p.face33==='loam',use:p.role33})
  if(reed)site.frost29??={value:0}
  const panes=[]
  Object.assign(k,{market,shop,salt,reed,rail,eaves,t,wood,panes,stone:cutStone29()})
  for(const axis of [0,1])for(const s of [-1,1])wall33(k,s,axis)
  p.clerestories=[]
  roof33(k)
  p.clerestories.push(...panes)
  box(p.earth28?beaten29():'floor',0,-.016,0,p.w+.018,.108,p.d+.018,p.earth28?0xbda989:0x998877,null)
  const n=ceil(p.d/.438)
  for(let j=0;j<n;j++){
    const z=(j+.5-n*.5)*p.d/n
    if(salt){
      box('oak',0,.026,z,p.w-.287,.032,p.d/n-.007,j%3?0x84613f:0x876a4e,null)
      for(const a of [-1,1])draw('tube','steel',a*(U-.459),.042,z,.019,.009,.018,steel,null)
    }else if(market){
      for(let i=-2;i<=2;i++)box('ceramic',i*.351,.033,z,.344,.021,p.d/n-.007,(i+j)%2===0?0x5c6a61:0xc8ab82,null)
    }else{
      for(const a of [-1,1])box(k.stone,a*.411,.021,z,.815,.045,p.d/n-.009,j%3?0x9e8874:0xae9d87,null)
    }
  }
  const x=shop?-.447:-.144,z=.211,y=min(2.845,eaves-.511)
  const lamp=element('lamp',x,y,z,.271,.314,.269,'steel',steel,{invisible:true,ray:true,strength:.118})
  rod(lamp,[x,p.h-.27,z],[x,y+.176,z],.013,'wire',steel,true)
  if(shop||rail||market){
    draw('tube','zinc',x,y+.157,z,.072,.121,.074,brass,lamp)
    draw('conic','zinc',x,y+.049,z,.228,.112,.229,market?0x465951:0x634f3b,lamp)
    draw('rim','zinc',x,y-.012,z,.228,.228,.223,brass,lamp,H)
  }else{
    draw('tube','zinc',x,y-.188,z,.118,.106,.118,0xac8348,lamp)
    draw('round','glass',x,y,z,.092,.136,.091,0xd9c39e,lamp)
    for(const a of [-1,1])rod(lamp,[x+.103*a,y-.208,z],[x+.108*a,y+.114,z],.009,'steel',steel,true)
    draw('conic','steel',x,y+.137,z,.128,.124,.132,bark,lamp)
  }
  draw('round','shine',x,y-.058,z,.069,.086,.067,0xe0a261,lamp)
  site.lamps.push({p,part:lamp,x:p.x+x,y:y-.115,z:p.z+z,level:0,power:shop?1.615:1.419})
  inventory33(k)
}
function wall33(k,s,axis){
  const {p,site,U,V,t,wood,eaves,stone,rail,market,shop,salt,reed,box,draw,rod,sign,rad,element,glass,panes}=k
  const A=axis?V-t:U,B=(axis?U:V)-t*.5,F=t*.5
  const outward=axis?s*H:s===1?0:PI
  const at=(x,y,r=0)=>axis?[s*(B+r),y,x]:[x,y,s*(B+r)]
  const scale=(x,y,z)=>axis?[z,y,x]:[x,y,z]
  const slab=(q,m,u,y,v,w,h,d,c)=>box(m,...at(u,y,v),...scale(w,h,d),c,q)
  const slat=(q,...a)=>slab(q,'oak',...a)
  const inward=!axis||s===p.entrance&&A>2.673
  const gateW=market?1.591:shop?2.011:salt?1.866:1.664
  const openings=[]
  if(inward)openings.push([0,gateW,true])
  if(!inward&&A<2.176)openings.push([0,1.26,false])
  else{
    const edge=inward?gateW*.5+.316:.342
    const span=A-edge-.31
    const count=span>2.461?2:1
    if(span>.499)for(const a of [-1,1])for(let i=0;i<count;i++){
      const w=span/count-(count>1?.256:0)
      openings.push([a*(edge+span*(i+.5)/count),w,false])
    }
  }
  function piece(l,r,b,h,name='post'){
    if(h-b<.01||r-l<.01)return
    const w=r-l,u=(l+r)*.5,y=(h+b)*.5,bearing=name==='post'
    const q=element('panel',...at(u,y),...scale(w,h-b,t),p.material,p.tint,{axis,side:s,bearing,wallType:name,strength:bearing?1.144:.789})
    p.panels.push(q)
    if(bearing){
      p.bearings.push(q)
      const W=min(.331,w-.038)
      if(market||rail){
        slab(q,stone,u,y,F+.021,W,h-b,.165,market?0xc9b290:0xab8872)
        for(let j=-1;j<=1;j++)slab(q,'slate',u+j*W*.245,y,F+.107,.023,h-b-1.206,.024,0x847765)
        for(let j=0;j<4;j++)slab(q,stone,u,h-.241+j*.061,F+.051,W+.061*j,.062,.157+.074*j,0xb79673)
      }else if(shop){
        slab(q,'brick',u,y,F+.089,W,h-b,.251,0x8e573e)
        for(let j=0;j<4;j++)slab(q,'zinc',u,.32+.746*j,F+.218,W+.026,.085,.021,steel)
      }else{
        const d=min(.147,W)
        for(const a of [-1,1])slat(q,u,y,a*(F+.049),d,h-b,.158,wood)
        if(salt){
          for(let j=0;j<5;j++)draw('tube','oak',...at(u,h-.463+j*.036,F+.043),.103,.027,.107,0x93724a,q)
        }
      }
    }
    if(b<.001){
      const base=salt?.479:market?.606:.391
      slab(q,stone,u,base*.5,0,w,base,t+.067,0x8e8066)
      for(let j=0;j<2;j++){
        const n=ceil(w/.489)+j
        for(let i=0;i<n;i++)slab(q,stone,l+w*(i+.5)/n,base*(j+.5)*.5,F+.052,w/n-.011,base*.5-.009,.047,
          [0x816d56,0x9e8b6d,0xaa9d81,0x857463][~~(rad()*4)])
      }
      slab(q,'slate',u,base+.034,.024,w,.071,t+.125,0x837664)
    }
    if(h===eaves){
      slab(q,shop?'steel':'oak',u,h-.072,.017,w,.144,t+.186,wood)
      if(market||rail)slab(q,stone,u,h-.201,F+.091,w,.112,.237,0xb7a384)
    }
    return q
  }
  let from=-A
  for(const [u,w,door] of openings.sort((a,b)=>a[0]-b[0])){
    const a=u-w*.5,b=u+w*.5
    const lo=door?0:market?.793:salt?1.147:.971
    const hi=door?(shop?2.524:2.304):min(eaves-.423,market?2.749:shop?2.54:2.336)
    const y=(lo+hi)*.5
    piece(from,a,0,eaves)
    const sill=piece(a,b,0,lo,'sill'),lintel=piece(a,b,hi,eaves,'lintel')
    from=b
    const [X,Y,Z]=p.toWorld(...at(u,y))
    const port={x:X,y:Y,z:Z,p,axis,side:s,dx:axis?s:0,dz:axis?0:s,low:lo,high:hi,width:w,door,level:0}
    p.apertures.push(port);site.portals.push(port)
    const trim=shop?'zinc':'oak'
    for(const d of [-1,1])slab(lintel,trim,u+d*(w*.5-.029),y,.019,.068,hi-lo+.034,t+.094,wood)
    slab(lintel,trim,u,hi-.018,.037,w+.098,.068,t+.107,wood)
    if(door){
      p.doors.push(port)
      // Recessed metal kick strips sit behind each open pair of doors.
      for(const d of [-1,1]){
        const U=u+d*(w*.5+.163),v=F+.209
        const q=element('leaf',...at(U,y,v),...scale(.253,hi-.149,.084),shop?'steel':'oak',wood,{frame:lintel,invisible:true,strength:.664})
        for(let j=-1;j<=1;j++)slab(q,trim,U+j*.082,y,v,.078,hi-.171,.074,j===0?wood:shop?0x76675d:0x694834)
        slab(q,'zinc',U,.247,v+.039,.251,.319,.024,0x6b5e4e)
        for(const h of [.426,1.163,hi-.234]){
          slab(q,'steel',U,h,v+.044,.262,.069,.037,steel)
          for(const e of [-1,1])slab(q,'zinc',U+e*.092,h,v+.077,.019,.017,.026,brass)
        }
        draw('rim','zinc',...at(U,1.128,v+.096),.038,.061,.039,brass,q,0,outward)
      }
      const title=(axis||market||shop||p.w<7||s===-1)?p.name:p.role33==='clinic'?'取水':'後院'
      sign(lintel,title,...at(u,hi+.296,F+.148),outward,min(2.071,max(1.042,.402*title.length)),.331,wood)
      slab(null,stone,u,.016,.02,w+.029,.064,.687,0xb5a38d)
      if(market||rail){
        slab(lintel,stone,u,hi+.617,F+.163,w+.629,.104,.544,0xbda384)
        for(let j=0;j<4;j++)slab(lintel,'slate',u,hi+.747+j*.065,F+.096,w+.377-j*.171,.046,.124,0x896c51)
      }
      continue
    }
    slab(sill,stone,u,lo,.017,w+.263,.104,t+.162,0xa58d6f)
    if(salt){
      const N=ceil(w/.25)
      for(let j=1;j<N;j++)slat(lintel,a+j*w/N,y,0,.031,hi-lo,.049,wood)
      for(let j=0;j<6;j++){
        const h=hi-.073-j*.078
        box('oak',...at(u,h,F+.079),w-.059,.101,.028,j%2?0x876c46:0x906c3c,lintel,.474,outward)
      }
      for(let s of [-1,1])slab(lintel,'wire',u+s*w*.297,hi-.25,F+.134,.011,.481,.018,0xc1a76d)
      continue
    }
    if(shop||market||rail){
      const N=max(2,ceil(w/(market?.437:.363))),h=hi-(shop?.513:.539)
      slab(lintel,trim,u,h,0,w,.064,.103,wood)
      for(let j=1;j<N;j++)slab(lintel,trim,a+w*j/N,y,.012,.041,hi-lo,.061,wood)
      if(market){
        for(let j=0;j<N;j++){
          const x=a+(j+.5)*w/N
          for(let s of [-1,1])rod(lintel,at(x+s*.43*w/N,h+.056),at(x-s*.43*w/N,hi-.046),.017,'zinc',brass)
        }
        slab(lintel,'zinc',u,y+.064,0,w,.025,.093,brass)
      }else if(shop){
        for(let j=0;j<2;j++)slab(lintel,trim,u,lo+.391+j*.41,.026,w,.032,.049,steel)
      }
      const pane=glass(lintel,...at(u,(hi+h)*.5,-.044),...scale(w-.093,hi-h-.074,.014),axis)
      panes.push(pane)
      if(market||rail&&s<0)port.pane=glass(lintel,...at(u,(h+lo)*.5,-.062),...scale(w-.083,h-lo-.102,.013),axis)
    }else{
      const n=ceil(w/.157)
      for(let j=1;j<n;j++)slat(lintel,a+j*w/n,y,.017,.024,hi-lo,.052,wood)
      for(const h of [lo+.238,hi-.239])slat(lintel,u,h,.023,w,.063,.061,wood)
      if(s===1&&u<0){
        const pane=glass(lintel,...at(u,hi-.122,-.029),...scale(w-.079,.169,.013),axis)
        panes.push(pane)
      }
      if(u>0){
        for(let j=-1;j<=1;j++)slat(lintel,u,hi-.084+j*.047,F+.102,w+.075,.046,.096,j?0x886035:0x94734b)
        for(const d of [-1,1])slab(lintel,'wire',u+d*w*.298,hi-.137,F+.157,.009,.289,.024,0xa0855a)
      }
    }
  }
  piece(from,A,0,eaves)
}
