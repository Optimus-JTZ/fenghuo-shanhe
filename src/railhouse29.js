import * as T from '../vendor/three.module.js'
import {chalk} from './indoor27.js'
import {roofs29,snow29} from './winter29.js'
const {PI,sin,cos,min,max,abs,hypot,atan,ceil}=Math,H=PI/2
const schemes={
 relay29:[0x5d3922,0x24423e,0xdab87f,0x4d5856,3.148,.567],
 kitchen29:[0x63452d,0x743527,0xe6d4aa,0x766352,3.076,.591],
 waiting29:[0x683d29,0x1e514e,0xe7d29d,0x465454,3.911,.694],
 lodging29:[0x6d4328,0x445044,0xd8b77d,0x686756,3.215,.853],
 fittings29:[0x69503c,0x32494c,0xd2bf92,0x53565a,3.353,.552],
 freight29:[0x5e4933,0x4b3b2c,0xb79166,0x6a5746,3.692,.68]
}
export function railhouse29(ctx){
 const {site,p,U,V,rad,element,box,draw,rod}=ctx
 const [wood,trim,cut,roofColor,eaves,snow]=schemes[p.trade]
 p.solidHeight29=eaves-.322
 p.clerestories=[];p.wood=p.tint=wood
 const express=p.trade==='waiting29',lodge=p.trade==='lodging29',freight=p.trade==='freight29'
 Object.assign(ctx,{trim,cut,roofColor,eaves,snow,express,lodge,freight})
 for(const axis of [0,1])for(const side of [-1,1])facade(ctx,axis,side)
 roofs29(ctx)
 const plank=ceil(p.d/.232)
 for(let j=0;j<plank;j++){
   const z=(j+.5)*p.d/plank-V
   const tone=new T.Color(j%2?0x906b4a:0x84613e).multiplyScalar(.77+rad()*.334)
   box('oak',0,.007,z,p.w-.006,.057,p.d/plank-.003,tone,null)
 }
 const low=express||freight?2.91:2.548
 const lamp=element('lamp',.089,low,.043,.211,.236,.217,'zinc',trim,{strength:.133,invisible:true,ray:true})
 site.lamps.push({part:lamp,x:p.x+.089,y:low-.116,z:p.z+.043,p,level:0,power:express?1.613:1.246})
 for(const j of express||freight?[-1,0,1]:[0]){
   const x=express?j*3.906:.089,z=freight?j*3.981:.043
   const h=low+.061*j
   rod(lamp,[x,p.h-(freight&&j?1.825:.391),z],[x,h+.132,z],.016,'wire',0x4b463d,true)
   draw('tube','zinc',x,h+.114,z,.052,.179,.052,0x655949,lamp)
   draw('conic','zinc',x,h+.028,z,.177,.148,.177,trim,lamp)
   draw('rim','steel',x,h-.047,z,.169,.172,.164,0xa7815c,lamp,H)
   draw('round','shine',x,h-.058,z,.07,.086,.072,0xffe3a1,lamp)
 }
 fill(ctx)
}
function facade(ctx,axis,side){
 const {p,site,t,U,V,rad,box,draw,element,glass,sign,rod,trim,cut,snow,eaves,freight,lodge,express}=ctx
 const depth=axis?U:V,span=axis?V-t:U
 const off=side*(depth-.5*t),face=axis?side*H:side<0?PI:0
 const direction=axis?-side:side
 const xform=(u,y,s=0)=>axis?[off+side*s,y,u]:[u,y,off+side*s]
 const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const slab=(q,m,u,y,o,w,h,d,c)=>box(m,...xform(u,y,o),...size(w,h,d),c,q)
 const porch=!axis&&side<0&&(express||lodge)||axis&&side===-1&&p.trade==='relay29'
 const count=ceil(eaves/.182),course=eaves/count
 const bare=[0x75482f,0x795539,0x634833,0x785538,0x664533,0x8c6744]
 const bay=(a,b,lo,hi,what)=>{
   if(b-a<=.008||hi-lo<=.008)return
   const width=b-a,u=(a+b)*.5,post=what==='post'
   const q=element('panel',...xform(u,(hi+lo)*.5),...size(width,hi-lo,t),'oak',p.wood,
     {axis,side,bearing:post,wallType:what,strength:post?.938:.716,invisible:true})
   p.panels.push(q)
   if(post)p.bearings.push(q)
   slab(q,'oak',u,(lo+hi)*.5,0,width,hi-lo,t-.022,p.wood)
   for(let i=0;i<count;i++){
     const a=max(lo,i*course),b=min(hi,(i+1)*course)
     if(b-a<.01)continue
     const y=(a+b)*.5,h=b-a
     slab(q,'oak',u,y,t*.5,width-.003,h-.005,.067,bare[(i+p.index+(side>0?3:0))%6])
     slab(q,'oak',u,y,-t*.5,width-.003,h-.004,.051,bare[(i+2*p.index+3)%6])
     if(a>.21)slab(q,'oak',u,a+.026,t*.5+.037,width-.002,.044,.025,bare[(i+1)%6])
     if(post&&i%2===1)for(const s of [-1,1]){
       const xx=u+s*(width*.5-.059)
       slab(q,'steel',xx,y,.182,.014,.014,.02,0x887765)
     }
   }
   if(post){
     slab(q,'oak',u,eaves*.5,.164,.171,eaves,.159,trim)
     slab(q,'oak',u,eaves*.5,-.167,.159,eaves,.103,p.wood)
     if(width>.271)for(const u0 of [u-.06,u+.06])slab(q,'oak',u0,eaves*.5,.242,.029,eaves-.166,.024,cut)
     for(const h of [.311,eaves-.376]){
       slab(q,'zinc',u,h,.234,.204,.086,.037,0x736e5f)
       slab(q,'steel',u,h,.264,.034,.035,.026,0x827765)
     }
   }
   if(lo<.081){
     slab(q,'slate',u,.109,.016,width,.242,t+.169,0x655945)
     slab(q,'brick',u,.262,.01,width,.124,t+.106,0x80614e)
     slab(q,'oak',u,.355,.006,width,.105,t+.127,trim)
   }
   if(hi>eaves-.016){
     slab(q,'oak',u,eaves-.111,.061,width,.249,t+.218,trim)
     slab(q,'oak',u,eaves-.219,.326,width,.037,.058,cut)
     const n=ceil(width/.247)
     for(let j=0;j<n;j++){
       const pos=a+width*((j+.5)/n)
       slab(q,'oak',pos,eaves-.156,.319,.109,.161,.138,cut)
       slab(q,'oak',pos,eaves-.129,.399,.046,.11,.039,trim)
     }
   }
   return q
 }
 let holes
 if(axis){
   if(freight)holes=[[-.69*span,1.928,true],[-.24*span,1.759],[.24*span,1.759],[.69*span,1.928,true]]
   else if(express||porch)holes=[[0,1.653,true]]
   else holes=[[-.423*span,1.483],[.413*span,1.469]]
 }else if(span>5.41)holes=[[-.756*span,1.758],[-.378*span,1.673],[0,2.045,true],[.378*span,1.668],[.756*span,1.752]]
 else holes=[[-.633*span,min(1.814,span*.436)],[0,freight?1.987:1.549,true],[.633*span,min(1.816,span*.436)]]
 let a=-span
 for(const [u,w,door=false]of holes){
   const g=u-w*.5,e=u+.5*w,lo=door?0:.944,hi=door?(express?2.577:freight?2.723:2.297):(express?2.789:2.356)
   bay(a,g,0,eaves,'post')
   const sill=bay(g,e,0,lo,'sill'),head=bay(g,e,hi,eaves,'lintel')
   const [x,y,z]=p.toWorld(...xform(u,(hi+lo)*.5))
   const gate={p,axis,side,x,y,z,level:0,dx:axis?side:0,dz:axis?0:side,width:w,door,low:lo,high:hi}
   p.apertures.push(gate);site.portals.push(gate)
   for(const s of [-1,1]){
      slab(head,'oak',u+s*(w*.5-.016),y,.034,.091,hi-lo,t+.226,trim)
      slab(head,'oak',u+s*(w*.5+.046),y,.274,.069,hi-lo+.104,.052,cut)
      for(let j=0;j<3;j++)slab(head,'steel',u+s*w*.5,lo+(.197+.36*j)*(hi-lo),.298,.018,.018,.015,0x8c7657)
      if(door)slab(head,'oak',u+s*.5*w,y,-.205,.092,hi-lo+.119,.057,cut)
   }
   slab(head,'oak',u,hi+.052,.024,w+.219,.112,t+.222,trim)
   slab(head,'oak',u,hi+.121,.273,w+.302,.055,.152,cut)
   slab(head,'oak',u,hi+.17,.261,w+.367,.053,.239,trim)
   if(snow)slab(head,snow29(),u,hi+.203,.288,w+.366,.034,.213,0xe8e0cd)
   if(door){
     p.doors.push(gate)
     const name=freight&&axis&&u>0?'交運處':p.label
     sign(head,name,...xform(u,hi+(express?.476:.39),.244),face,express?2.149:1.547,express?.397:.291,trim)
     slab(null,'slate',u,.021,.024,w,.047,.753,0x9a8972)
     // Sliding leaf clears the whole throat. The split hinge and handle
     // are attached to the lintel, not to an invisible door in the passage.
     const leaf=freight?.412:.241
     for(const s of [-1,1]){
       const X=u+s*(w*.5+leaf*.5+.111)
       slab(head,'oak',X,hi*.5,.307,leaf,hi-.134,.074,trim)
       for(let j=-1;j<=1;j++)slab(head,'oak',X+j*leaf*.315,hi*.5,.348,leaf*.296,hi-.182,.023,bare[(j+5)%6])
       for(let h of [.37,1.167,hi-.384]){
         slab(head,'zinc',X,h,.366,leaf+.013,.073,.037,0x7a633f)
         for(let j of [-1,1])slab(head,'steel',X+j*.314*leaf,h,.392,.021,.021,.016,0x534437)
       }
       draw('rim','steel',...xform(X,1.099,.417),.051,.062,.052,0xb8a37f,head,0,face)
     }
   }else{
     slab(sill,'oak',u,lo-.082,.023,w+.211,.161,t+.254,trim)
     slab(sill,'oak',u,lo-.037,.264,w+.339,.058,.203,cut)
     if(snow)slab(sill,snow29(),u,lo+.006,.257,w+.242,.043,.223,0xdbd9d0)
     const divider=hi-.414
     for(const c of [lo+.049,lo+.526,divider,hi-.046])slab(head,'oak',u,c,.058,w,.048,.112,trim)
     for(const s of [-1,1]){
       slab(head,'oak',u+s*.022,y,.071,.033,hi-lo,.128,cut)
       slab(head,'oak',u+s*w*.255,y,.043,.032,hi-lo,.071,trim)
       for(let j=0;j<(express?2:1);j++)slab(head,'oak',u+s*(.101+j*.211)*w,hi-.222,.063,.028,.423,.071,cut)
       const p1=glass(head,...xform(u+s*.245*w,(lo+divider)*.5,.006),...size(w*.5-.082,divider-lo-.054,.014),axis)
       const p2=glass(head,...xform(u+s*.245*w,hi-.207,.006),...size(w*.5-.082,.349,.014),axis)
       gate.pane=p1;p.clerestories.push(p1,p2)
       for(const b of [-1,1])slab(head,'steel',u+s*w*.473,lo+.684+b*.394,.113,.052,.104,.039,0x84673e)
     }
     if(express||lodge){
       for(let j=0;j<9;j++){
         const x=u+w*((j+.5)/9-.5)
         const y=(hi-.083)-abs(4-j)*.061
         slab(head,'oak',x,y+.626,.234,w*.094,.297,.053,trim)
         slab(head,'oak',x,y+.628,.267,w*.038,.192,.035,cut)
       }
     }
   }
   a=e
 }
 bay(a,span,0,eaves,'post')
 if(!porch)return
 canopy29(ctx,axis,side)
}

function canopy29(ctx,axis,s){
  const {p,box,draw,rod,element,trim,eaves,cut,U,V,express,lodge}=ctx
  const span=axis?p.d-.64:p.w-.263
  const at=(x,y,z)=>axis?[s*(U+z),y,x]:[x,y,s*(V+z)]
  const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
  const length=express?1.784:1.054,base=eaves-.351
  const count=ceil(span/2.619),dx=span/count
  for(let j=0;j<count;j++){
    const x=(j+.5-count*.5)*dx
    const panel=element('beam',...at(x,base-.074,length*.5),...size(dx,.145,length),'oak',p.wood,
      {axis,side:s,invisible:true,strength:.696})
    // The canopy is cantilevered clear of the stairs and cart routes.
    for(let a=0;a<6;a++){
      const u=(a+.5)/6,reach=u*length
      box('oak',...at(x,base-u*.147,reach),...size(dx,.093,length/6+.006),p.wood,panel)
      box(snow29(),...at(x,base+.063-u*.147,reach),...size(dx-.004,.046+.021*sin(4*u+x),length/6+.012),0xc7d1d6,panel)
    }
    box('oak',...at(x,base-.173,length),...size(dx,.174,.133),trim,panel)
    box('oak',...at(x,base-.223,length+.071),...size(dx,.053,.043),cut,panel)
    const a=x+(j%2?-.453:.448)*dx
    if(abs(a)<1.19)continue
    box('oak',...at(a,base-.313,length*.5),...size(.116,.119,length),p.wood,panel)
    rod(panel,at(a,base-.942,0),at(a,base-.317,length-.217),.119,'oak',trim)
    rod(panel,at(a,base-.701,0),at(a,base-.363,.382),.062,'oak',cut)
    draw('tube','zinc',...at(a,base-.74,.098),.036,.177,.035,0x806b56,panel,axis?H:0,0,axis?0:H)
  }
}
function stove(ctx,x,z,yaw){
  const {furniture,p,U,V,eaves,element,box,draw}=ctx
  const o=furniture('coalstove29',x,z,yaw,1,0xffffff,'steel',1.405,[.191,.029,0,1.156,.823,1.348])
  const X=x+.081*cos(yaw)-.231*sin(yaw),Z=z-.231*cos(yaw)-.081*sin(yaw)
  const H=p.h-.174-(p.h-.174-eaves)*abs(Z)/V
  const end=H+.839
  const pipe=element('iron',X,(end+.984)*.5,Z,.207,end-.984,.207,'zinc',0x4d4741,{frame:o.q,invisible:true,ray:true,strength:.63})
  draw('tube','zinc',X,.5*(end+2.324),Z,.097,end-2.324,.096,0x574638,pipe)
  for(const k of [2.369,H+.121,end-.184,end-.06])draw('tube','steel',X,k,Z,.119,.041,.117,0x836d5c,pipe)
  for(const a of [-1,1])box('zinc',X+.094*a,end+.026,Z,.027,.197,.036,0x614f3d,pipe)
  draw('conic','zinc',X,end+.127,Z,.181,.083,.181,0x605044,pipe)
  return o
}
function fill(ctx){
  const {p,site,rad,U,V,t,box,rod,draw,element,furniture,attach}=ctx
  const u=U-t,v=V-t
  const lamp=(q,x,y,z,a=0)=>attach(q,'oilbox29',x,y,z,a,.845,0xffe0c1)
  function ledger(x,z,yaw,lines){
    const {q,y}=furniture('roster27',x,z,yaw)
    const material=chalk({site},lines)
    const display=draw('plane',material,x+.0395*sin(yaw),y+1.26,z+.0395*cos(yaw),1.232,.871,1,0xffffff,q,0,yaw)
    return {q,display}
  }
  if(p.trade==='relay29'){
    const station=furniture('wireoffice29',u-.569,-1.742,-H)
    const face=u-.116
    const wall=p.panels.find(q=>q.axis===1&&q.side===1&&q.bearing&&abs(q.z)<.34)
    if(!wall)throw Error('missing receiver wall')
    const horn=element('item',face-.133,1.577,0,.441,.912,.704,'oak',0x644635,
      {invisible:true,strength:.327,frame:wall})
    horn.model='horn29'
    attach(horn,'horn29',face,1.196,0,-H)
    for(let d=0;d<3;d++){
      const Z=-.061+d*.059,Y=2.348+d*.061
      rod(horn,[face,1.986,Z],[face,Y,Z],.008,'wire',0x7f684c,true)
      rod(horn,[face,Y,Z],[u+.467,Y+.013,Z],.008,'wire',0x98826e,true)
      draw('tube','ceramic',u+.448,Y+.012,Z,.029,.143,.029,0xd4cdad,horn,0,0,H)
    }
    const standing=new T.Vector3(p.x+.912,0,p.z+.059),eye=new T.Vector3(p.x+face-.403,1.579,p.z)
    site.telegraph29={p,station,q:horn,standing,eye}
    p.instrument28={q:horn,standing,eye,caption:'值房电话'}
    stove(ctx,-u+.615,v-.931,H)
    furniture('bench29',-u+.461,-1.995,H,.965)
    const written=ledger(u-.477,1.146,-H,['橋北值房','巡線的人未回','先別摘燈','粉筆寫到半截','替我把名補全'])
    site.chalk29={...written,p,standing:new T.Vector3(p.x+.582,0,p.z+.947),eye:new T.Vector3(p.x+1.91,1.328,p.z+1.117)}
    furniture('reelcart28',1.429,2.723,-1.026,.839)
  }else if(p.trade==='kitchen29'){
    stove(ctx,-u+.669,-2.567,H)
    furniture('gruel27',u-.809,-2.128,-H,1)
    furniture('teahearth27',u-.473,1.932,-H,.983)
    const desk=furniture('canteen29',u-.566,.003,-H)
    const bowl=attach(desk.q,'bowl29',desk.x-.143,desk.y+.763,desk.z-.077,-H)
    site.bowl29={q:desk.q,bowl,p,standing:new T.Vector3(p.x+.607,0,p.z-.182),
      eye:new T.Vector3(p.x+desk.x-.157,desk.y+.876,p.z-.094)}
    furniture('pickles28',-u+.542,1.624,H)
    furniture('bench29',-u+.429,-.624,H,.9)
    furniture('fuel28',1.528,3.184,PI,.763)
    furniture('hamper27',-1.598,3.067,PI,.92)
  }else if(p.trade==='waiting29'){
    const register=furniture('tickets29',3.867,-v+.598,.041)
    site.stub29={p,q:register.q,standing:new T.Vector3(p.x+3.762,0,p.z-v+2.023),
      eye:new T.Vector3(p.x+register.x,1.156,p.z+register.z+.516)}
    stove(ctx,-u+.729,-v+.941,.514)
    for(let s of [-1,1]){
      furniture('bench29',s*2.234,v-.467,PI)
      furniture('bench29',s*4.583,v-.467,PI)
    }
    furniture('snowload29',-3.206,-v+.891,.082)
    ledger(u-.411,-1.91,-H,['候車須知','今日停開','行李暫存西房','茶水在飯堂','請看好小孩'])
    const turn=furniture('railbox28',-4.534,1.749,.083,.819)
    lamp(turn.q,-4.468,.737,1.738,.618)
    for(const side of [-1,1]){
      const point=element('iron',side*2.017,1.622,-2.986,.119,3.178,.114,'steel',0x836347,{strength:1.236})
      for(let j=-2;j<=2;j++){
        const X=side*(2.04+.28*j)
        box('oak',X,2.143,-2.881,.195,.371,.098,0x775438,point)
        box('paper',X,2.144,-2.827,.164,.337,.013,0xdbc89d,point)
        for(let k=0;k<4;k++)box('wire',X,2.012+.071*k,-2.818,.086-.01*((j+k+2)%2),.016,.003,0x725235,point)
        rod(point,[X,2.335,-2.88],[side*2.025,2.567,-2.98],.014,'wire')
      }
    }
  }else if(p.trade==='lodging29'){
    for(const x of [-2.438,2.438])furniture('kang28',x,-v+1.113,0,.97,x>0?0xd2c5bb:0xa4acac,'brick',1.481,[0,0,0,2.81,1.933,.733])
    stove(ctx,2.031,1.941,PI)
    furniture('fuel28',u-.451,1.561,-H,.861)
    furniture('bench29',-2.386,v-.492,PI)
    furniture('reelcart28',-u+.59,.73,H,.847)
  }else if(p.trade==='fittings29'){
    furniture('lathe27',-2.724,-.231,H)
    furniture('fitter28',2.419,-v+.692,.0)
    furniture('drillpress28',u-.864,.042,-H)
    furniture('drivers28',1.984,v-1.012,PI,.911)
    furniture('rakes28',-2.38,-v+.668,0,.87)
    furniture('fuel28',-2.519,v-.426,PI)
  }else if(p.trade==='freight29'){
    furniture('snowload29',-1.906,-5.366,0,.949)
    furniture('snowload29',1.931,-5.419,.036,.962)
    furniture('railbox28',2.551,-1.667,-H)
    furniture('railbox28',2.441,1.572,-H)
    furniture('bench29',-2.717,1.797,H)
    furniture('tickets29',-2.721,-1.499,H,.897)
    for(const s of [-1,1])furniture('casks27',s*1.926,v-.978,PI,.893)
    const rack=furniture('railbox28',-1.858,.051,.048,.861)
    lamp(rack.q,-1.663,.775,.088)
  }
}
