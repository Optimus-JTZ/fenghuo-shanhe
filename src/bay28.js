import * as T from '../vendor/three.module.js'
import {faceStyle27} from './frontage27.js'
import {prop19} from './set19.js'
import {rng} from './materials.js'
import {pitch28} from './roof28.js'
import {gables28,overhaul28} from './works28.js'
import {sleeper28} from './sleeper28.js'
import {railhouse29} from './railhouse29.js'
import {huaiBay29} from './huaiBay29.js'
import {linehouse29} from './linehouses29.js'
import {stoneWorks29} from './stoneWorks29.js'
import {workyard28} from './workyard28.js'
import {dwelling28} from './dwelling28.js'
import {mill28} from './mill28.js'
const {min,max,abs,sin,cos,PI,ceil,hypot}=Math,H=PI/2
const V=T.Vector3
// All structures are the same local coordinate frame as the room, so
// colliders, baked lighting, dynamic surfaces and marker positions agree.
import {buildTai30} from './taiRegion30.js'
import {buildSouth30} from './southRegion30.js'
import {buildNorth30} from './northRegion30.js'
import {buildLuo31} from './luoRegion31.js'
import {buildXiang31} from './xiangRegion31.js'
import {buildVillage31} from './village31.js'
import {buildHeng32} from './hengRegion32.js'
import {buildHan32} from './hanRegion32.js'
import {buildFort32} from './fortRegion32.js'
import {buildLiao33} from './liaoRegion33.js'
import {buildPing33} from './pingRegion33.js'
export function build28(site,p){
  Object.assign(p,{label:p.name,material:'brick',thickness:.294,region27:'works',parts:[],panels:[],doors:[],bearings:[],
    apertures:[],decks:[],bays:[],furniture:[],eaves27:[],use:'repair',wood:0x62402b,tint:0xa6775b})
  if(p.style==='courtyard')Object.assign(p,{material:'plaster',thickness:.366,region27:'court',earth28:true,
    use:p.trade==='relay'?'relay':p.trade==='dorm'?'inn':'home',tint:0xcdb892})
  if(p.style==='wayhouse')Object.assign(p,{material:'oak',thickness:.284,region27:'depot',use:'desk',wood:0x704326,tint:0x795333})
  const {w,d,h}=p,U=w/2,V0=d/2,t=p.thickness
  const {fabric,signs}=site
  const rad=rng(p.hash^28470618)
  const pose=new T.Object3D(),axis=new V(),up=new V(0,1,0)
  const tx=(k,x,y,z,W,Y,D,mat,col,opt)=>site.part(p,k,0,x,y,z,W,Y,D,mat,col,opt)
  const draw=(geo,mat,x,y,z,W,Y,D,tone,part,rx=0,ry=0,rz=0)=>fabric.emit(p,geo,mat,x,y,z,W,Y,D,tone,part,rx,ry,rz)
  const box=(mat,x,y,z,W,Y,D,tone,q,rx=0,ry=0,rz=0)=>draw('box',mat,x,y,z,W,Y,D,tone,q,rx,ry,rz)
  function element(k,x,y,z,W,Y,D,m,col,opt={}){
    const q=tx(k,x,y,z,W,Y,D,m,col,opt)
    if(!opt.invisible){
      const [material,color]=k==='panel'?faceStyle27(p,0,m,col):[m,col]
      if(k==='panel')q.tint27=material?.name?.startsWith('清水砖')?'kiln':m
      if(material?.name?.startsWith('草泥墙')){q.tint27='loam';q.glaze28=color}
      box(material,x,y,z,W,Y,D,color,q)
    }
    return q
  }
  function rod(q,a,b,s,m='wire',color=0x665945,circle=false){
    const [x,y,z]=a,[A,B,C]=b
    axis.set(A-x,B-y,C-z)
    const length=axis.length()
    if(length<.00001)return
    pose.position.set(...p.toWorld(.5*(A+x),.5*(B+y),.5*(C+z)))
    pose.quaternion.setFromUnitVectors(up,axis.normalize())
    pose.scale.set(s,length,s);pose.updateMatrix()
    return fabric.add(circle?'tube':'box',m,pose.matrix,color,q)
  }
  function glass(q,x,y,z,w,h,d,axis){
    const a=element('pane',x,y,z,w,h,d,'glass',0xc3d3d8,{axis,strength:.038,ray:true,frame:q})
    return a
  }
  function sign(q,label,x,y,z,angle,W,Y,edge=0x432b1c){
    box('oak',x,y,z,W+.113,Y+.121,.079,edge,q,0,angle)
    const index=signs.label(label,Math.floor(rad()*8))
    return draw('plane',signs.mat,x+.047*sin(angle),y,z+.047*cos(angle),W,Y,1,new T.Color(index,1,1),q,0,angle)
  }
  function attach(owner,key,x,y,z,angle=0,scale=1,tone=0xffffff,rx=0,rz=0){
    const m=prop19(key)
    pose.position.set(...p.toWorld(x,y,z))
    pose.rotation.set(rx,angle+p.angle,rz,'YXZ')
    pose.scale.setScalar(scale);pose.updateMatrix()
    return fabric.add(m.g,m.mat,pose.matrix,tone,owner)
  }
  function furniture(key,x,z,a=0,scale=1,tone=0xffffff,material='oak',strength=.89,hull=null,level=0){
    const m=prop19(key),c=cos(a),s=sin(a),y=.038+level*p.rise
    const [u,v,l,w,d,h]=hull||[m.u,m.v,m.low,m.w,m.d,m.h-m.low]
    const q=tx('furniture',x+scale*(u*c+v*s),y+scale*(l+.5*h-m.low),z+scale*(v*c-u*s),
      scale*(abs(c*w)+abs(s*d)),scale*h,scale*(abs(c*d)+abs(s*w)),material,material==='steel'?0x445345:p.wood,{strength})
    q.model=key;q.level=level
    const rec=attach(q,key,x,y-scale*m.low,z,a,scale,tone)
    p.furniture.push(q)
    return {q,x,y:y-scale*m.low,z,angle:a,scale,rec}
  }
  const rail=p.trade==='repair28'||p.trade==='iron28'
  const eaves=p.h-(rail?2.273:1.742),step=p.d/4
  p.solidHeight29=eaves-.417
  const kit={site,p,rad,U,V:V0,t,eaves,step,box,draw,rod,sign,element,tx,attach,glass,furniture}
  if(p.liao33)return buildLiao33(kit)
  if(p.ping33)return buildPing33(kit)
  if(p.heng32)return buildHeng32(kit)
  if(p.han32)return buildHan32(kit)
  if(p.fort32)return buildFort32(kit)
  if(p.village31)return buildVillage31(kit)
  if(p.luo31)return buildLuo31(kit)
  if(p.xiang31)return buildXiang31(kit)
  if(p.south30)return buildSouth30(kit)
  if(p.addition30&&p.trade.startsWith('tai'))return buildTai30(kit)
  if(p.north30)return buildNorth30(kit)
  if(p.style==='cob29'||p.style==='loft29')return huaiBay29(kit)
  if(p.style==='redhouse'||p.style==='stonehouse')return linehouse29(kit)
  if(p.turret29)return stoneWorks29(kit)
  if(p.style==='wayhouse')return railhouse29(kit)
  if(p.trade==='sleepers')return sleeper28(kit)
  if(p.style==='workyard')return workyard28(kit)
  if(p.earth28)return dwelling28(kit)
  envelope(kit)
  if(rail)gables28(kit)
  else teeth(kit)
  services(kit)
  if(rail)overhaul28(kit)
  else mill28(kit)
}

function envelope({site,p,rad,U,V,t,eaves,step,box,draw,element,rod,glass,sign}){
  const inward=-Math.sign(p.x),shadow=0x4e4740,steel=0x4b534d,rock=0xa08c75
  // Two distinct gate profiles. The freight entrance accepts the width
  // of a cloth trolley, the smaller side passage is for the shift change.
  for(const axis of [0,1])for(const side of [-1,1]){
    const span=axis?p.d-2*t:p.w,off=side*((axis?U:V)-t*.5)
    const along=(u,y,r=0)=>axis?[off+r*side,y,u]:[u,y,off+r*side]
    const dims=(w,h,d)=>axis?[d,h,w]:[w,h,d]
    const shape=(mat,u,y,r,w,h,d,col,q)=>box(mat,...along(u,y,r),...dims(w,h,d),col,q)
    const face=axis?side*H:side===1?0:PI
    function panel(u,v,lo,hi,style){
      if(v-u<.006||hi-lo<.004)return
      const w=v-u,h=hi-lo,m=(u+v)/2
      const q=element('panel',...along(m,(hi+lo)*.5),...dims(w,h,t),'brick',p.tint,
        {axis,side,bearing:style==='post',wallType:style,strength:style==='post'?1.213:.907})
      p.panels.push(q)
      if(style==='post'){
        p.bearings.push(q)
        const E=side>0?1:-1
        // Stepped piers, bond courses and corner plates sit on the same
        // scored physical pier as the window reveal and arch springing.
        const sz=min(.469,w+.025)
        shape('slate',m,.263,.036,w,.532,t+.122,0x756b5d,q)
        shape('zinc',m,.547,.033,w+.016,.047,t+.123,0x8b8070,q)
        shape('brick',m,eaves*.512,t*.469,sz,eaves-.112,.225,0x915536,q)
        for(let j=0;j<4;j++)shape('brick',m,eaves-.161-j*.114,t*.551,sz+.212-.045*j,.112,.352-.039*j,j%3?0x845239:0x985f42,q)
        for(const h of [1.123,3.319]){
          shape('zinc',m,h,.283,.154,.217,.034,0x706254,q)
          for(const u of [-.046,.046])shape('steel',m+u,h,.309,.025,.028,.029,0x6a6258,q)
        }
        shape('slate',m,eaves-.066,.062,w+.061,.131,.537,0x969181,q)
        shape('oak',m,eaves*.494,-t*.57,.172,eaves-.081,.193,0x63503d,q)
      }
      if(lo<.05)shape('slate',m,.107,.028,w,.214,t+.081,shadow,q)
      return q
    }
    const apertures=[]
    if(axis){
      for(let j=0;j<4;j++){
        const u=(j-1.5)*step
        const gate=side===inward&&(j===0||j===3||j===1&&p.trade==='repair28')||side!==inward&&j===1
        apertures.push([u,gate?2.126:step-.769,gate])
      }
    }else{
      apertures.push([-.346*span,1.113,false],[0,1.743,true],[.346*span,1.124,false])
    }
    let end=-span*.5
    for(const [u,w,door]of apertures){
      const a=u-.5*w,b=u+.5*w,y0=door?0:.938,y1=door?2.894:3.523
      panel(end,a,0,eaves,'post')
      const fill=panel(a,b,0,y0,'sill')
      const head=panel(a,b,y1,eaves,'lintel')
      const [x,y,z]=along(u,(y1+y0)*.5),out=t*.5
      const [X,Y,Z]=p.toWorld(x,y,z)
      const gate={p,axis,side,x:X,y:Y,z:Z,dx:axis?side:0,dz:axis?0:side,low:y0,high:y1,width:w,door,level:0}
      p.apertures.push(gate);site.portals.push(gate)
      if(door)p.doors.push(gate)
      shape('slate',u,eaves-.071,.037,w,.137,t+.166,0xb4a48d,head)
      shape('brick',u,eaves-.21,.074,w,.139,.363,0xa65b3b,head)
      shape('zinc',u,y1+.063,.023,w+.24,.136,t+.182,steel,head)
      for(const e of [-1,1]){
        shape('steel',u+e*(w/2-.03),(y0+y1)*.5,.033,.063,y1-y0,.147,steel,head)
        shape('brick',u+e*(w/2+.042),(y0+y1)*.5,.148,.079,y1-y0+.056,.061,0x965336,head)
      }
      if(door){
        const titles={spin:['機務間','細紗'],loom:['出布口','織布'],iron28:['軸承庫','檢修'],repair28:['工房','修配']}
        const labels=axis&&side===inward?(u<0?(p.trade==='repair28'&&u< -3?'修車處':p.name):titles[p.trade][0]):titles[p.trade][1]
        sign(head,labels,...along(u,3.437,out+.086),face,Math.max(1.24,.462*labels.length),.458)
        // Suspended sliders are secured clear of the portal, leaving
        // the entire opening available to a runner or wounded escort.
        const narrow=axis?.37:.225
        for(const s of [-1,1]){
          const v=u+s*(w*.5+narrow*.5-.026)
          shape('oak',v,1.453,.317,narrow,2.776,.069,0x35524e,head)
          for(let j=0;j<4;j++)shape('oak',v+(j-1.5)*narrow*.237,1.451,.356,narrow*.227,2.705,.024,j%2?0x4c6256:0x456353,head)
          for(const h of [.285,1.156,2.548]){
            shape('steel',v,h,.368,narrow+.017,.063,.041,0x584d3d,head)
            for(const e of [-1,1])shape('steel',v+e*narrow*.349,h,.397,.023,.027,.037,0x938269,head)
          }
          const [x1,y1,z1]=along(v,2.961,.329)
          draw('tube','zinc',x1,y1,z1,.073,.071,.073,0x887a68,head,H,0,face)
        }
        shape('steel',u,2.892,.281,w+.183+narrow*2,.068,.124,0x574a35,head)
        shape('slate',u,.021,0,w,.05,.65,rock,null)
      }else{
        shape('slate',u,y0-.042,.043,w+.269,.119,t+.206,rock,fill)
        shape('zinc',u,y0+.044,.021,w+.084,.089,t+.03,steel,fill)
        const columns=axis?6:3,rows=5
        for(let j=0;j<rows;j++){
          const z0=y0+j*(y1-y0)/rows
          shape('zinc',u,z0+.034,.02,w,.044,.081,steel,head)
        }
        for(let j=1;j<columns;j++)shape('zinc',a+j*w/columns,(y1+y0)*.5,.025,.037,y1-y0,.073,steel,head)
        for(let j=0;j<columns;j+=3){
          const l=w*3/columns,m=a+l*.5+j*w/columns
          for(let k=0;k<2;k++){
            const y=y0+(k?4:1.5)*(y1-y0)/rows,height=(k?2:3)*(y1-y0)/rows
            if(rad()<.105)continue
            gate.pane=glass(head,...along(m,y,.017),...dims(l-.064,height-.054,.012),axis)
          }
        }
        for(let i=0;i<ceil(w/.169);i++){
          const f=(i+.5)/ceil(w/.169)
          shape('brick',a+w*f,y1+.232-.061*(2*f-1)**2,.162,.142,.228,.083,rad()<.48?0x865339:0x9b6944,head)
        }
      }
      end=b
    }
    panel(end,span*.5,0,eaves,'post')
  }
}


function teeth({p,site,step,V,U,t,glass,element,draw,box,rod,eaves}){
  const fall=p.h-eaves-.134,angle=Math.atan(fall/step)
  const slope=fall/step,factor=Math.hypot(1,slope)
  const lower=eaves+.043,upper=lower+fall
  const iron=0x57524d,brick=0x875641,ridge=0x645344,hard=0x474a47
  const span=p.w+.285
  p.clerestories=[]
  for(let i=0;i<4;i++){
    const z=-V+i*step
    const principal=element('beam',0,lower-.19,z,span-.283,.219,.149,'zinc',hard,{axis:0,side:i>1?1:-1,strength:1.074})
    box('steel',0,lower-.29,z,span-.278,.036,.207,iron,principal)
    box('steel',0,lower-.079,z,span-.273,.039,.213,iron,principal)
    for(let j=0;j<11;j++){
      const x=(j-5)*p.w/10
      box('steel',x,lower-.19,z,.043,.181,.171,0x696052,principal)
      if(j<10){
        const u=x+p.w/10
        rod(principal,[x,lower-.073,z+.103],[u,lower-.318,z+.103],.021,'steel',0x816e5e)
        rod(principal,[u,lower-.073,z-.103],[x,lower-.318,z-.103],.021,'steel',0x816e5e)
      }
    }
    // North-light windows face negative Z. Their own panes can fail
    // separately from a dislodged wall pier or sloping roof strip.
    const paneHeight=fall-.228
    for(const side of [-1,1]){
      const h=.5*(lower+upper),cx=span*.25*side
      const roof=element('roof',cx,h,z+step*.5,span*.5,.163,step,'zinc',0x814937,
          {strength:.837,invisible:true,slope28:slope})
      pitch28(roof,roof.box)
      p.decks.push(roof)
      box('zinc',cx,h,z+step*.5,span*.5+.006,roof.H/factor,step*factor+.034,brick,roof,angle)
      box('oak',cx,h-.094,z+step*.5,span*.5+.005,.026,step*factor,0x826044,roof,angle)
      for(let j=0;j<15;j++){
        const x=cx+(j-7)*span/30
        box('zinc',x,h+.096,z+step*.5,.034,.048,step*factor+.056,j%3?0x93533f:0x764131,roof,angle)
        if(j%5===2)box('oak',x,h-.154,z+step*.5,.076,.147,step*factor,0x62422d,roof,angle)
      }
      for(let j=1;j<7;j++){
        const r=j/7
        box('oak',cx,upper-r*fall-.182,z+r*step,span*.5,.057,.071,0x674936,roof,angle)
      }
      box('zinc',cx,upper+.014,z,span*.5,.109,.189,ridge,roof)
      box('steel',cx,lower+.093,z+.014,span*.5,.187,.099,iron,principal)
      const width=(p.w-.41)/12
      for(let j=0;j<6;j++){
        const x=(j+.5)*width*side,y=lower+.118+fall*.5
        const pane=glass(roof,x,y-.045,z+.014,width-.041,paneHeight,.019,0)
        p.clerestories.push(pane)
        box('steel',x+side*width*.5,y-.042,z,.038,fall-.104,.057,iron,roof)
        box('steel',x,y-.063,z,width,.036,.056,iron,roof)
        if(i===0){
          const gate={x:p.x+x,y,z:p.z+z,p,axis:0,side:-1,dz:-1,dx:0,width,height:paneHeight,level:0,door:false,high:y+paneHeight*.5,low:y-paneHeight*.5,pane}
          p.apertures.push(gate);site.portals.push(gate)
        }
      }
      const x=side*(U-.102)
      // Short brick closers follow the gable, with a continuous capping.
      const n=14
      for(let j=0;j<n;j++){
        const z0=z+(j+.5)*step/n,k=fall*(1-(j+.5)/n)
        const ledge=element('item',x,lower+.5*k,z0,.214,k+.036,step/n+.004,'brick',0x936954,
          {frame:roof,strength:.632})
        if(j%2)box('slate',x+.116*side,lower+k-.112,z0,.025,.038,step/n,0x937e6b,ledge)
      }
      box('slate',x,h+.021,z+step*.5,.349,.164,step*factor+.033,0x7e6452,roof,angle)
      box('steel',x,lower+fall*.494,z,.124,fall,.117,0x55483d,roof)
      rod(roof,[x,lower+.01,z+step-.06],[x,lower-.297,z+.05],.057,'steel',0x5b5146)
      for(let j=0;j<4;j++){
        const a=j/4,b=a+.25
        rod(roof,[x,upper-a*fall-.204,z+.017+a*step],[x,lower-.037,z+b*step-.026],.047,'steel',hard)
      }
    }
    const post=element('iron',0,(upper+lower)*.5,z,.09,fall-.047,.1,'steel',0x49504b,{strength:.711,frame:principal,ray:true})
    for(let a of [-1,1])rod(post,[0,lower+.044,z],[a*.628,upper-.049,z],.024,'zinc',iron)
  }
  const last=element('beam',0,eaves-.107,V-.113,p.w,.171,.217,'zinc',hard,{axis:0,side:1,strength:.846})
  box('zinc',0,eaves+.063,V+.078,span,.15,.26,0x57473f,last)
}

function services({p,site,U,V,step,eaves,draw,box,element,rod,rad}){
  box('floor',0,.007,0,p.w-.023,.059,p.d-.008,0x9b8770,null)
  for(let j=0;j<5;j++){
    const z=-V+j*step
    box('zinc',0,.039,z,p.w-.42,.003,.017,0x756557,null)
    for(const a of [-1,1]){
      const x=a*(U-.427)
      box('slate',x,.024,z,.531,.042,.631,0x726c62,null)
    }
  }
  const lamp=element('lamp',0,3.248,0,.372,.347,.371,'steel',0x544334,{strength:.12,invisible:true,ray:true})
  const [x,y,z]=p.toWorld(0,3.128,0)
  site.lamps.push({part:lamp,x,y,z,p,level:0,power:1.611})
  for(let j=-1;j<=1;j++){
    const z=j*step
    const x=.135*sin(p.hash+j*3)
    rod(lamp,[x,eaves-.211,z],[x,3.473,z],.012,'wire',0x3b342f,true)
    draw('tube','steel',x,3.441,z,.071,.185,.071,0x584833,lamp)
    draw('conic','zinc',x,3.327,z,.231,.157,.231,0x384e46,lamp)
    draw('rim','steel',x,3.237,z,.232,.232,.232,0x756653,lamp,H)
    draw('round','shine',x,3.21,z,.062,.081,.062,0xdacfa2,lamp)
  }
  const column=element('iron',0,3.902,.01,.11,.106,p.d-.41,'steel',0x665442,{strength:1.33,ray:true})
  for(const d of [-1,1])rod(column,[d*.13,3.86,-V+.121],[d*.13,3.86,V-.121],.016,'wire',0x644c2e,true)
  for(const q of p.clerestories||[])q.box.strike='window'
}
