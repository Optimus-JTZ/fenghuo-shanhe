import * as T from '../vendor/three.module.js'
import {tileRoof28} from './roofing28.js'
import {masonry29,cutStone29} from './mason29.js'
import {faceStyle27} from './frontage27.js'
import {stoneWorks29} from './stoneWorks29.js'
import {addCarpentry19} from './structure19.js'
import {beaten29} from './forecourt29.js'
import {hanStock32} from './hanStock32.js'
const {PI,ceil,sqrt,hypot,min,max,abs,sin,cos}=Math,H=PI/2
const iron=0x635b4e,bronze=0xba985f,basalt=0x88796a,dark=0x443626
const finish={
  station:['plaster',0xd6c6a6,0x3e544d,.316],
  brick:['brick',0x975c3f,0x514537,.352],
  shed:['brick',0x885839,0x424c43,.244],
  lime:['plaster',0xddc7a3,0x674333,.291],
  timber:['oak',0x88664f,0x714628,.241],
  stone:['wall',0x948370,0x464737,.386]
}
// Shared profile of pressed zinc, including the short lap between sheets.
// Every sheet rides a real sloping deck segment, including when it falls.
let sheet
function cladding(k,board,x,y,z,a,w,L,F){
  const {draw,box,rad}=k
  if(!sheet){
    const P=[],tex=[],idx=[],N=72
    for(let j=0;j<=N;j++){
      const u=j/N,h=.016*cos(24*PI*u),v=P.length/3
      for(const s of [-1,1]){P.push(u-.5,h,s*.5);tex.push(u,.5+.5*s)}
      if(j)idx.push(v-2,v-1,v,v,v-1,v+1)
    }
    sheet=new T.BufferGeometry()
    sheet.setAttribute('position',new T.Float32BufferAttribute(P,3))
    sheet.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    sheet.setIndex(idx);sheet.computeVertexNormals()
    sheet.name='漢口 · 咬口鐵皮'
  }
  const span=L*F,n=ceil(w/1.538)
  for(let j=0;j<n;j++){
    const X=x+w*((j+.5)/n-.5)
    const tint=new T.Color(0x9e9c8d).multiplyScalar(.717+rad()*.341)
    draw(sheet,'zinc',X,y+.079,z,w/n+.001,1,span+.04,tint,board,a)
    for(let r=0;r<2;r++){
      const u=X+w/n*(r-.5)
      box('zinc',u,y+.083,z,.018,.039,span+.062,iron,board,a)
      for(let i=0;i<6;i++){
        const d=(i*.164-.41)*span
        draw('tube','steel',u,y+.114-d*sin(a),z+d*cos(a),.017,.029,.017,bronze,board,a)
      }
    }
    box('oak',X,y-.116,z,.081,.131,span+.058,k.p.wood,board,a)
  }
  box('zinc',x,y+.097,z,w,.032,.108,0x817769,board,a)
}
function flat(k){
  const {p,site,box,draw,stone}=k
  p.style='bunker'
  function chunk(kind,level,x,y,z,w,h,d,mat,col,opt={}){
    const q=site.part(p,kind,level,x,y,z,w,h,d,mat,col,opt)
    if(!opt.invisible)box(mat,x,y,z,w,h,d,col,q)
    return q
  }
  addCarpentry19({p,site,kit:site.fabric,element:chunk,box,shape:draw,style:'wall',shade:p.tint,timber:p.wood,trim:basalt})
  for(const q of p.decks){
    if(q.kind!=='roof')continue
    const X=Math.sign(q.x)*(k.U-.069)
    box(stone,X,p.h+.159,0,.293,.297,p.d+.214,0x9c9389,q)
    for(const a of [-1,1])box(stone,q.x,p.h+.153,(k.V-.049)*a,q.w,.311,.286,0x92887a,q)
    for(let j=0;j<5;j++){
      const z=p.d*(j*.187-.374)
      box(stone,X,p.h+.327,z,.34,.071,p.d*.182,0xbab19f,q)
      box('zinc',q.x,p.h+.025,z,q.w,.027,.059,iron,q)
    }
  }
}
function observatory(k){
  stoneWorks29(k)
  const {p,site,draw,box,rod,furniture,U,V}=k
  const Y=p.h+.171,side=p.x>0?1:-1
  const roof=p.decks.find(q=>q.kind==='roof'&&q.x*side>0)
  const x=side*(U-.612),z=V-.671
  draw('tube','steel',x,Y+.947,z,.042,2.306,.042,iron,roof)
  draw('tube','zinc',x,Y+2.187,z,.024,1.085,.024,bronze,roof)
  for(const a of [-1,1]){
    box('oak',x,Y+1.814,z,.136,.107,1.286,p.wood,roof)
    draw('tube','ceramic',x,Y+1.943,z+a*.497,.063,.167,.062,0xbfbbac,roof)
    rod(roof,[x,Y+1.381,z],[side*.411,Y-.112,z+a*.511],.013,'wire',iron,true)
  }
  furniture('telegraph27',U-.971,-V+.927,0,.831,0xd5cab8,'steel',1.082,null,1)
  const q=p.furniture.find(f=>f.model==='railbox28')
  ;(site.han32??={})[p.trade]={q,p,standing:new T.Vector3(p.x+.127,0,p.z),eye:new T.Vector3(q.X-.391,q.Y+.085,q.Z)}
}
export function hanHall32(k){
  const {site,p,U,V,element,draw,box,rod,rad}=k
  if(p.face32==='signal')return observatory(k)
  const [mat,tint,wood,t]=finish[p.face32]
  const shed=p.face32==='shed',brick=p.face32==='brick',office=p.face32==='station',stonewall=p.face32==='stone'
  const rural=p.face32==='lime'||p.face32==='timber'
  const eaves=stonewall?p.h-.191:max(3.104,p.h-.163-min(V*(shed?.251:rural?.436:.348),1.427))
  p.use=p.role32;p.material=mat;p.tint=tint;p.wood=wood;p.thickness=t
  p.region27=mat==='oak'?'depot':brick||shed?'works':'han32'
  p.solidHeight29=eaves-.156
  const rock=masonry29(),stone=cutStone29()
  Object.assign(k,{t,eaves,shed,brick,office,stonewall,wood,rock,stone,rural,upper:[]})
  for(const axis of [0,1])for(const a of [-1,1])wall(k,axis,a)
  if(stonewall){
    p.clerestories=[];flat(k)
  }else{
    const [m,c]=faceStyle27(p,0,mat,tint)
    const over=shed?.738:rural?.615:.469,n=p.w>8.1?4:p.w>5.432?3:2
    const beams=U>3.431?[-U+.29,-1.688,1.688,U-.29]:[-U+.274,0,U-.274]
    tileRoof28({...k,gable28:(q,...args)=>box(m,...args,c,q)},
      {eaves,over,cap:.128,n,beams,wall:t,wood,paint:shed?0x837260:office?0x5e625f:0x605348,thatch29:shed?cladding:null})
    for(const s of [-1,1]){
      const z=s*(V-.077),m=shed?'steel':'oak'
      const beam=element('beam',0,eaves-.121,z,p.w,.176,.174,m,wood,{axis:0,side:s,strength:1.29})
      if(!rural){
        const Z=z+s*(over+.127),h=eaves-over*(p.h-.163-eaves)/V-.25
        draw('tube','zinc',0,h,Z,.078,p.w+.332,.078,iron,beam,0,0,H)
        for(let i=0;i<=ceil(p.w/.57);i++){
          const X=p.w*(i/ceil(p.w/.57)-.5)
          rod(beam,[X,eaves-.238,z],[X,h-.044,Z],.051,m,wood,true)
          draw('rim','steel',X,h,Z,.084,.101,.081,0x90836e,beam,0,H)
        }
        const X=s*(U-.162)
        const q=element('iron',X,(h-.113)*.5,s*(V+.092),.119,h-.327,.128,'zinc',iron,
          {invisible:true,strength:.481,frame:beam,ray:true})
        draw('tube','zinc',X,q.y,q.z,.062,q.H,.062,0x938673,q)
        rod(q,[X,h,Z],[X,h-.22,q.z],.062,'zinc',iron,true)
        rod(q,[X,.144,q.z],[X,.081,q.z+s*.161],.062,'zinc',iron,true)
        for(const f of [.282,.663,.892])draw('tube','steel',X,q.H*f,q.z,.074,.044,.074,iron,q)
      }else{
        for(let i=-3;i<=3;i++){
          const x=i*p.w*.133
          box('oak',x,eaves-.24,z+s*.133,.081,.089,.71,wood,beam,.313*s)
        }
      }
    }
  }
  p.clerestories.push(...k.upper)
  box(rural?beaten29():'floor',0,-.023,0,p.w,.122,p.d,rural?0xc9ae86:0x97856e,null)
  const n=ceil(p.d/.547)
  for(let i=0;i<n;i++){
    const z=p.d*((i+.5)/n-.5)
    if(shed){
      box('oak',0,.019,z,1.916,.047,p.d/n-.011,i%3?0x896749:0x7e6044,null)
      for(const s of [-1,1])draw('tube','zinc',.816*s,.043,z,.014,.013,.014,iron,null)
    }else{
      for(const s of [-1,1])box(stone,.38*s,.019,z,.748,.046,p.d/n-.008,i%3?0xa6927a:0xb3a189,null)
      if(office)box('ceramic',0,.04,z,1.659,.011,.039,i%2?0x64716d:0x775f46,null)
    }
  }
  const x=.258,Y=min(3.091,eaves-.473),z=-.217
  const lamp=element('lamp',x,Y,z,.391,.376,.389,'steel',iron,{invisible:true,ray:true,strength:.139})
  rod(lamp,[x,p.h-.264,z],[x,Y+.134,z],.012,'wire',iron,true)
  draw('tube','zinc',x,Y+.164,z,.058,.168,.057,bronze,lamp)
  draw('conic','zinc',x,Y+.046,z,.223,.154,.223,rural?0x785b39:0x455954,lamp)
  draw('rim','steel',x,Y-.031,z,.224,.224,.224,0x847257,lamp,H)
  draw('round','shine',x,Y-.076,z,.057,.079,.061,0xe6b980,lamp)
  site.lamps.push({part:lamp,x:p.x+x,y:Y-.123,z:p.z+z,p,level:0,power:shed?1.624:stonewall?.959:1.296})
  hanStock32(k)
}
function wall(k,axis,s){
  const {site,p,U,V,t,rad,box,draw,rod,element,sign,glass,wood,eaves,brick,shed,office,rural,stonewall,rock,stone}=k
  const R=axis?V-t:U,offset=(axis?U:V)-t*.5,F=t*.5
  const yaw=axis?s*H:s<0?PI:0
  const at=(u,y,v=0)=>axis?[(offset+v)*s,y,u]:[u,y,(offset+v)*s]
  const size=(a,b,c)=>axis?[c,b,a]:[a,b,c]
  const slab=(q,m,u,y,v,w,h,d,c)=>box(m,...at(u,y,v),...size(w,h,d),c,q)
  function piece(l,r,lo,hi,style='post',owner=null){
    const w=r-l,h=hi-lo,u=(r+l)*.5,y=(lo+hi)*.5
    if(w<=.005||h<=.008)return
    const load=style==='post'
    const q=element(owner?'item':'panel',...at(u,y),...size(w,h,t),p.material,p.tint,
      {axis,side:s,bearing:load,wallType:style,invisible:stonewall,frame:owner,strength:load?(stonewall?1.534:1.093):.773})
    if(stonewall){
      q.rock29=0xb3ac9a
      box(rock,...at(u,y),...size(w,h,t),0xb3ac9a,q)
    }
    if(owner)return q
    p.panels.push(q)
    if(load){
      p.bearings.push(q)
      const B=min(.387,w-.022)
      if(stonewall){
        slab(q,stone,u,y,F-.014,B,h,.184,0x8f867c)
        for(let j=0;j<ceil(h/.319);j++)slab(q,stone,u,(j+.5)*h/ceil(h/.319),F+.076,B,h/ceil(h/.319)-.011,.064,j%2?0x998f7b:0x887667)
      }else if(office||brick){
        slab(q,office?'plaster':'brick',u,y,F,B,h,.194,office?0xd1bea1:0x935136)
        for(let j=0;j<4;j++)slab(q,stone,u,eaves-.156-.094*j,F+.062,B+.163-.037*j,.095,.331-.027*j,0xa29484)
        if(office)for(let i=-1;i<=1;i++)slab(q,stone,u,y,F+.111,.022,h-.913,.031,0x9c8164)
      }else{
        for(const a of [-1,1])slab(q,shed?'zinc':'oak',u,y,F*a,min(.149,B),h,.145,wood)
        if(shed){
          for(const v of [.306,2.216,eaves-.382]){
            slab(q,'zinc',u,v,F+.081,.197,.127,.036,iron)
            for(const d of [-1,1])slab(q,'steel',u+d*.067,v,F+.104,.017,.023,.014,bronze)
          }
        }
      }
    }
    if(!lo){
      const base=stonewall?.656:rural?.372:.515
      slab(q,stone,u,base*.5,.031,w,base,t+.104,0xa59981)
      for(let j=0;j<ceil(w/.471);j++){
        const pitch=w/ceil(w/.471)
        slab(q,stone,l+(j+.5)*pitch,base*.475,F+.083,pitch-.011,base*.892,.057,[0x9d886c,0x8b7768,0x817269][~~(rad()*3)])
      }
      slab(q,'slate',u,base+.038,.022,w,.064,t+.153,basalt)
    }
    if(hi===eaves)slab(q,stonewall?stone:rural?'oak':'brick',u,hi-.074,.044,w,.147,t+.144,rural?wood:0x887462)
    return q
  }
  const gate=!axis||R>2.563&&s===p.entrance&&!stonewall
  const door=axis?1.456:shed?2.066:office?1.791:1.582
  const slots=[]
  if(gate)slots.push([0,door,true])
  const start=gate?door*.5+.273:.182
  if(!gate&&(R<2.21||stonewall)){
    slots.push([0,stonewall?1.657:min(1.613,R),false])
  }else{
    const span=R-start-.27,n=span>2.287?2:1
    if(span>.49)for(const a of [-1,1])for(let j=0;j<n;j++){
      const w=span/n-(n===2?.19:0)
      slots.push([a*(start+span/n*(j+.5)),w,false])
    }
  }
  let pos=-R
  for(const [u,w,isDoor]of slots.sort((a,b)=>a[0]-b[0])){
    const a=u-.5*w,b=u+.5*w
    const lo=isDoor?0:stonewall?1.231:shed?1.104:.927
    const hi=isDoor?(shed?2.549:2.264):stonewall?1.807:min(2.369,eaves-.785)
    const arch=(brick||office)&&!isDoor
    const rise=arch?min(w*.236,.417):0
    piece(pos,a,0,eaves)
    const sill=piece(a,b,0,lo,'sill'),head=piece(a,b,hi+rise,eaves,'lintel')
    pos=b
    const [X,Y,Z]=p.toWorld(...at(u,(lo+hi)*.5))
    const gate={p,axis,side:s,x:X,y:Y,z:Z,dx:axis?s:0,dz:axis?0:s,low:lo,high:hi,width:w,level:0,door:isDoor}
    site.portals.push(gate);p.apertures.push(gate)
    for(const d of [-1,1])slab(head,shed?'zinc':'oak',u+d*(w*.5-.029),Y,.019,.065,hi-lo,.142,wood)
    slab(head,'oak',u,hi-.022,.006,w+.111,.085,t+.046,wood)
    if(isDoor){
      p.doors.push(gate)
      if(!axis)sign(head,p.name,...at(0,hi+.331,F+.132),yaw,min(2.118,p.name.length*.434),.393,wood)
      slab(null,stone,u,.017,0,w+.059,.066,.723,0xb4a284)
      for(const d of [-1,1]){
        const x=u+d*(w*.5+.151)
        const q=element('leaf',...at(x,Y,F+.185),...size(.226,hi-.184,.073),'oak',wood,{invisible:true,strength:.572,frame:head})
        for(let j=-1;j<=1;j++)slab(q,'oak',x+j*.072,Y,F+.176,.069,hi-.174,.076,j%2?wood:dark)
        for(const h of [.326,1.127,hi-.282]){
          slab(q,'zinc',x,h,F+.218,.237,.081,.033,iron)
          for(const v of [-1,1])slab(q,'steel',x+v*.067,h,F+.239,.019,.021,.023,bronze)
        }
        draw('rim','steel',...at(x,1.033,F+.253),.041,.065,.042,bronze,q,0,yaw)
      }
      continue
    }
    slab(sill,stone,u,lo,.059,w+.171,.099,t+.219,0xa49280)
    if(stonewall){
      slab(head,'steel',u,hi,.075,w+.238,.119,t+.286,iron)
      for(const d of [-1,1])for(let j=0;j<2;j++)slab(head,'steel',u+d*(w*.5+.015),1.371+.241*j,F+.123,.156,.053,.121,0x876e4c)
      continue
    }
    if(arch){
      // A fanlight uses separate masonry closers above the true arc,
      // with a central spring and five glazing bars fixed to the lintel.
      const steps=11
      for(let j=0;j<steps;j++){
        const l=a+j*w/steps,r=l+w/steps
        const t=((j+.5)/steps-.5)*2,h=rise*sqrt(max(0,1-t*t))
        piece(l,r,hi+h,hi+rise,'arc',head)
      }
      for(let j=0;j<16;j++){
        const t=PI*j/16,r=PI*(j+1)/16
        const outer=a=>at(u+(w*.5+.044)*cos(a),hi+(rise+.056)*sin(a),F+.083)
        rod(head,outer(t),outer(r),.101,office?'slate':'brick',office?0xad9d85:j%2?0x904b36:0x995536)
        if(j%3===2)rod(head,at(u,hi),at(u+w*.5*cos(t),hi+rise*sin(t)),.023,'oak',wood)
      }
      slab(head,stone,u,hi+rise+.053,F+.094,.146,.197,.131,0xb8a78a)
    }
    const split=rural||shed?hi-.385:lo+.628*(hi-lo),n=ceil(w/(rural?.214:.344))
    slab(head,shed?'steel':'oak',u,split,.02,w,.061,.074,wood)
    for(let j=1;j<n;j++)slab(head,shed?'steel':'oak',a+j*w/n,Y,.022,.028,hi-lo,.047,wood)
    if(!rural){
      const pane=glass(head,...at(u,(split+hi)*.5,-.046),...size(w-.064,hi-split-.058,.013),axis)
      k.upper.push(pane)
      if(office&&u<0&&s===-1)gate.pane=glass(head,...at(u,(split+lo)*.5,-.046),...size(w-.067,split-lo-.109,.013),axis)
    }else if(u<0){
      for(let j=0;j<6;j++)slab(head,'oak',u,hi-.083-.054*j,F+.038,w-.068,.049,.037,j%2?0x876447:0xab8156)
    }
  }
  piece(pos,R,0,eaves)
}
