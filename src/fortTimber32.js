import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {cutStone29,masonry29} from './mason29.js'
import {tileRoof28} from './roofing28.js'
import {beaten29} from './forecourt29.js'
import {earthFinish28} from './loam28.js'
const {min,abs,ceil,sin,cos,PI}=Math,H=PI*.5

const palette={
  west:[0x77513a,0xc8ad87,0x696257,'ward'],
  east:[0x4c493b,0xab845d,0x514f51,'relay'],
  bridge:[0x78442d,0xc1946c,0x656462,'repair'],
  road:[0x504a39,0x9d7755,0x565151,'desk'],
  relay:[0x744c37,0xc4a585,0x6b625a,'ward'],
  smith:[0x473b31,0x93775d,0x514d46,'repair'],
  gate:[0x6b392b,0xbf9162,0x5e5a4d,'tea']
}
const furnishings={
  west:[[-1,'litterFort32',0,1,.616],[1,'woundcase27',-.71,.937],[1,'oilbox29',.93,.812]],
  east:[[1,'wireoffice29',-.37,.973,1.07],[-1,'pliers32',.71,.952],[-1,'cases29',-1.18,.931],[1,'ration29',1.433,.895]],
  bridge:[[1,'lanternFort32',-.692,.957,1.291],[-1,'rakes28',.366,.958],[1,'tooljack29',.923,.927],[-1,'railbox28',-1.347,.811]],
  road:[[-1,'lanternFort32',-.856,.922,1.315],[1,'ticketdesk31',.486,.923],[-1,'supply27',.932,.867],[1,'ration29',-1.117,.888]],
  relay:[[1,'woundcase27',-.783,.938,1.115],[-1,'cot27',.41,.948],[1,'quiltload29',1.828,.899],[-1,'wardlinen27',-1.958,.891],[1,'oilbox29',-2.324,.918]],
  smith:[[-1,'wheelsmith29',-.743,.945,1.069],[1,'stockwheels29',1.31,.89],[-1,'fuel28',1.201,.892],[1,'planes29',-.855,.926]],
  gate:[[-1,'teahearth27',.812,.956,.967],[1,'flatbread29',-.762,.916],[1,'ration29',1.113,.899],[-1,'bench29',-1.121,.855]]
}
export function shelter32(k){
  const {site,p,U,V,box,draw,attach,element,rod,furniture}=k
  const [wood,tint,cap,use]=palette[p.trade]
  const shed=['west','road','smith'].includes(p.trade)
  const hut=p.trade==='gate'||p.trade==='east'
  const width=shed?.209:hut?.271:.322
  const h=p.h-.163-min(V*(hut?.428:.354),1.237)
  const stone=cutStone29(),rock=masonry29(),earth=earthFinish28()
  Object.assign(p,{wood,tint,material:'wall',region27:'fort',use,thickness:width,solidHeight29:h-.176})
  Object.assign(k,{shed,hut,t:width,h,stone,rock,earth})
  const panes=[]
  for(let axis=0;axis<2;axis++)for(const side of [-1,1])wall32(k,axis,side,panes)
  const end=U-width*.5
  tileRoof28({...k,gable28:(q,...args)=>box(hut?earth:rock,...args,hut?tint:0xc2aa8d,q)},
    {eaves:h,over:shed?.587:.427,wall:width,wood,n:3,cap:.117,paint:cap,beams:[-end,-.782,.782,end]})
  p.clerestories=panes
  box(stone,0,-.187,0,p.w+.103,.391,p.d+.073,0x776454,null)
  box(beaten29(),0,.011,0,p.w-.232,.041,p.d-.223,0xcfad84,null)
  const depth=p.d-2*width,n=ceil(depth/.476)
  for(let j=0;j<n;j++){
    const z=depth*((j+.5)/n-.5)
    if(shed){
      for(let i=0;i<2;i++)box('oak',0,.025,z+(i-.5)*depth/(2*n),p.w-.392,.027,depth/(2*n)-.008,
        [0x8d6945,0x936e4e,0x825837][(i+j)%3],null)
    }else box(stone,0,.023,z,1.348,.031,depth/n-.017,j%3===1?0xa49381:0x837567,null)
  }
  // A short chain and soot-darkened pendant. Its light follows the intact
  // lamp part. It cannot remain suspended after a roof collapse.
  const low=h-.582
  const q=element('lamp',.437,low,.487,.189,.348,.196,'zinc',0x644e37,{invisible:true,ray:true,strength:.173})
  attach(q,'oilbox29',.437,low-.172,.487,.14,.554)
  rod(q,[.437,low+.151,.487],[.437,p.h-.367,.487],.011,'wire',0x36291e,true)
  site.lamps.push({p,level:0,part:q,x:p.x+.437,y:low-.046,z:p.z+.487,power:use==='ward'?1.417:1.162})
  for(const [side,key,z,wanted,target] of furnishings[p.trade]){
    const shape=prop19(key),factor=min(wanted,(U-width-.908)/shape.d,2*(V-width-abs(z)-.179)/shape.w)
    const x=side*(U-width-.126-factor*shape.d*.5)
    const {q}=furniture(key,x+side*shape.v*factor,z-side*shape.u*factor,-side*H,factor)
    draw('plane','smudge',x,.041,z,q.W+.327,q.D+.368,1,0x3e3026,q,-H)
    if(target){
      const standing=new T.Vector3(q.X-side*(.861+.5*q.W),0,q.Z)
      const eye=new T.Vector3(q.X-side*.363*q.W,min(target,q.box.max.y-.04),q.Z)
      site.fort32[p.trade]={p,q,eye,standing}
    }
  }
}

function wall32(k,axis,s,panes){
  const {site,p,t,U,V,h,shed,hut,stone,rock,earth,box,element,draw,sign,glass,rad}=k
  const extent=axis?V-t:U,J=t*.5,normal=(axis?U:V)-J
  const at=(u,y,w=0)=>axis?[(normal+w)*s,y,u]:[u,y,(normal+w)*s]
  const size=(a,b,c)=>axis?[c,b,a]:[a,b,c]
  const ledge=(q,m,u,y,w,a,b,c,col)=>box(m,...at(u,y,w),...size(a,b,c),col,q)
  const timber=p.wood,shade=0x513325,steel=0x655647
  const herb=p.use==='ward'
  function face(a,b,bottom,top,what='post'){
    const centre=(a+b)/2,w=b-a,d=top-bottom,y=bottom+.5*d
    if(w<.013||d<.013)return null
    const post=what==='post'
    const q=element('panel',...at(centre,y),...size(w,d,t),'wall',p.tint,
      {axis,side:s,invisible:true,bearing:post,strength:post?1.281:.743,wallType:what})
    p.panels.push(q)
    if(post)p.bearings.push(q)
    if(shed){
      ledge(q,'oak',centre,y,0,w,d,t-.025,shade)
      const n=ceil(w/.174)
      for(let j=0;j<n;j++){
        const x=centre+w*((j+.5)/n-.5)
        ledge(q,'oak',x,y,J,w/n-.007,d-.008,.046,[0x705137,0x936b43,0x755133,0x8b6947][(j+p.index)%4])
        if(post)for(const Ht of [.694,h-.328])ledge(q,'steel',x,Ht,J+.022,.018,.021,.017,steel)
      }
    }else if(!hut){
      q.rock29=0xd2bca4
      ledge(q,rock,centre,y,0,w,d,t,q.rock29)
    }else ledge(q,earth,centre,y,0,w,d,t,p.tint)
    if(bottom<.03){
      ledge(q,rock,centre,.259,.017,w,.546,t+.056,0xcbb799)
      const blocks=ceil(w/.441)
      for(let i=0;i<blocks;i++){
        const x=a+(i+.5)*w/blocks
        ledge(q,stone,x,.153,J+.052,w/blocks-.011,.286,.094,i%2?0x877567:0xa18a72)
        ledge(q,stone,x,.482,J+.047,w/blocks-.015,.132,.124,i%2?0xbb9b7e:0x897565)
      }
    }
    if(top===h){
      ledge(q,'oak',centre,h-.134,.063,w,.179,t+.227,timber)
      ledge(q,'oak',centre,h-.047,.117,w,.091,t+.24,shade)
      if(!axis){
        const n=ceil(w/.298)
        for(let i=0;i<n;i++)ledge(q,'oak',a+(i+.5)*w/n,h-.106,J+.127,.089,.133,.273,0x81573a)
      }
    }
    if(post){
      ledge(q,'oak',centre,h*.517,J+.039,.109,h-.198,.126,timber)
      for(const v of [.621,h-.291])ledge(q,'steel',centre,v,J+.061,.113,.046,.11,steel)
    }
    return q
  }
  const holes=[]
  if(axis){
    for(const dir of [-1,1])holes.push([dir*extent*.483,min(extent*.652,1.538),false])
  }else{
    const width=p.trade==='west'||p.trade==='smith'?1.932:1.517
    holes.push([0,width,true])
    if(extent>2.055){
      const w=extent-width*.5
      for(const dir of [-1,1])holes.push([dir*(width*.5+w*.482),w*.608,false])
    }
  }
  let left=-extent
  for(const [u,w,door]of holes.sort((a,b)=>a[0]-b[0])){
    const a=u-w*.5,b=u+w*.5
    const low=door?0:axis&&shed?.774:1.089,high=door?(shed?2.301:2.211):2.194
    face(left,a,0,h);left=b
    const sill=face(a,b,0,low,'sill')
    const head=face(a,b,high,h,'lintel')
    const y=(high+low)*.5,[X,Y,Z]=p.toWorld(...at(u,y))
    const opening={p,x:X,y:Y,z:Z,dx:axis?s:0,dz:axis?0:s,axis,side:s,width:w,door,level:0,low,high}
    site.portals.push(opening);p.apertures.push(opening)
    for(const q of [-1,1]){
      ledge(head,'oak',u+(w*.5-.028)*q,y,.019,.079,high-low+.057,t+.106,timber)
      ledge(head,'oak',u+(w*.5+.031)*q,high+.011,.061,.109,.174,t+.165,shade)
    }
    ledge(head,'oak',u,high+.052,.037,w+.141,.129,t+.148,0x875739)
    if(door){
      p.doors.push(opening)
      ledge(null,stone,u,.022,.048,w+.143,.049,.681,0x938575)
      if(s===1||p.trade==='road')sign(head,p.label,...at(u,high+.316,J+.142),s===1?0:PI,w*.881,.257,timber)
      for(const dir of [-1,1]){
        const hinge=dir*(w*.5-.021),L=shed?.677:.591
        const leaf=element('leaf',...at(hinge,y,-L*.5-.09),.077,high-.127,L,'oak',timber,
          {axis:1,side:dir,invisible:true,strength:.701,frame:head})
        for(let j=0;j<6;j++)ledge(leaf,'oak',hinge,y,-.09-(j+.5)*L/6,.067,high-.121,L/6-.003,j%2?timber:0x82543a)
        for(const Ht of [.261,1.063,high-.253]){
          ledge(leaf,'steel',hinge-dir*.042,Ht,-.09-L*.5,.024,.057,L-.014,steel)
          for(let j=0;j<4;j++)ledge(leaf,'zinc',hinge-dir*.059,Ht,-.168-L*j*.244,.017,.024,.024,0x94816a)
        }
        draw('rim','steel',...at(hinge-dir*.089,.961,-L+.043),.059,.068,.061,steel,leaf,0,H)
      }
    }else{
      ledge(sill,stone,u,low-.053,.047,w+.261,.121,t+.172,0x907c67)
      for(const side of [-1,1]){
        const pane=glass(head,...at(u+side*w*.24,y,-.022),...size(.448*w,high-low-.043,.012),axis)
        opening.pane=pane;panes.push(pane)
      }
      for(let j=1;j<6;j++)ledge(head,'oak',a+w*j/6,y,.017,j===3?.051:.023,high-low,.051,timber)
      for(const step of [0,.24,.5,.76,1])ledge(head,'oak',u,low+(high-low)*step,.027,w,.029,.066,shade)
      // Roll-up rain screen above the front opening. All layers belong to
      // the lintel rather than surviving as world-space decorations.
      if((!axis&&s>0)||shed){
        const cloth=herb?0xb4a38a:0x8d7446
        for(let i=0;i<4;i++)ledge(head,'linen',u,high-.036-i*.041,J+.091,w+.066,.054,.117,cloth)
        for(const q of [-1,1])ledge(head,'oak',u+q*.296*w,high-.09,J+.112,.038,.237,.117,0x795539)
        if(herb){
          ledge(head,'linen',u,high-.116,J+.155,.131,.047,.022,0x8b3429)
          ledge(head,'linen',u,high-.116,J+.157,.046,.128,.022,0x8b3429)
        }
      }
    }
  }
  face(left,extent,0,h)
}
