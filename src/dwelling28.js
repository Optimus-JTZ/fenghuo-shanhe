import * as T from '../vendor/three.module.js'
import {faceStyle27} from './frontage27.js'
import {tileRoof28} from './roofing28.js'
const {hypot,sin,cos,abs,min,max,PI,ceil}=Math,H=PI/2
const schemes={
  cobbler:[0x69472e,0x8a4426,0x655e50,2.951,0xa68859],
  relay:[0x563c28,0x31433b,0x615e54,3.014,0x7c624f],
  dorm:[0x594439,0x494438,0x68676a,3.186,0x715440],
  seam:[0x72503a,0x36565a,0x656660,2.965,0xa28465]
}
export function dwelling28(ctx){
  const {site,p,U,V,t,draw,element,box,rod,furniture,attach,glass,sign,rad}=ctx
  const [wood,paint,slate,eaves,trim]=schemes[p.trade]
  const [finish,tone]=faceStyle27(p,0,p.material,p.tint)
  p.wood=wood
  const D=V-t,B=1.861+(p.hash%29)*.002
  const bay=(B+U-t)*.5
  const entry=p.trade==='relay'?1.718:1.572
  const ear=(q,...a)=>box(finish,...a,tone,q)
  const master=p.trade==='relay',shoes=p.trade==='cobbler'
  // The hearth and the end of the heated platform abut the same wall.
  // Front and back doors are collinear and never open onto the stove.
  for(const axis of [0,1])for(const side of [-1,1]){
    const face=axis?H*side:side>0?0:PI
    const inner=axis?D:U
    const off=side*((axis?U:V)-t*.5)
    const at=(u,y,r=0)=>axis?[off+side*r,y,u]:[u,y,off+side*r]
    const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
    const slab=(k,u,y,r,w,h,d,tone,q)=>box(k,...at(u,y,r),...size(w,h,d),tone,q)
    function stretch(a,b,lo,hi,role){
      if(b-a<.002||hi-lo<.002)return
      const w=b-a,u=(a+b)*.5
      const post=role==='post'
      const q=element('panel',...at(u,(hi+lo)*.5),...size(w,hi-lo,t),'plaster',p.tint,{axis,side,bearing:post,wallType:role,strength:post?1.089:.769})
      p.panels.push(q)
      if(post)p.bearings.push(q)
      if(!lo){
        const height=.268+rad()*.045
        slab('slate',u,height*.47,.003,w,height,t+.082,0x89735d,q)
        for(let j=0;j<2;j++){
          const n=ceil(w/.402)+j
          for(let k=0;k<n;k++){
            const W=w/n,x=a+W*(k+.5)
            slab('slate',x,(j+.53)*height*.49,.22,W-.012,height*.476,.049+rad()*.037,
              [0x8c7964,0x695d51,0x6c6256,0x9e866b][(k+j)%4],q)
          }
        }
        slab('slate',u,height+.027,.017,w,.062,t+.095,0x82725f,q)
      }
      if(hi===eaves)slab('oak',u,eaves-.106,.029,w,.151,t+.095,wood,q)
      return q
    }
    const left=axis?(side<0?.688:.859):bay
    const cuts=axis?[[left,1.344]]:[[-bay,side>0?2.296:1.667],[0,entry,true],[bay,side>0?2.308:1.868]]
    let end=-inner
    for(const [u,w,door=false]of cuts){
      const a=u-w*.5,b=u+w*.5,lo=door?0:axis?1.279:side<0?1.094:.855,hi=door?2.26:2.343
      stretch(end,a,0,eaves,'post')
      const low=stretch(a,b,0,lo,'sill'),head=stretch(a,b,hi,eaves,'lintel')
      const [x,y,z]=p.toWorld(...at(u,(hi+lo)*.5))
      const gate={p,axis,side,x,y,z,dx:axis?side:0,dz:axis?0:side,width:w,level:0,door,low:lo,high:hi}
      site.portals.push(gate);p.apertures.push(gate)
      slab('oak',u,hi+.052,.027,w+.274,.127,t+.126,wood,head)
      for(const s of [-1,1]){
        slab('oak',u+s*(w*.5-.024),y,.009,.078,hi-lo,.151,paint,head)
        slab('oak',u+s*(w*.5+.046),y,.2,.095,hi-lo+.086,.067,wood,head)
      }
      if(door){
        p.doors.push(gate)
        sign(head,p.label,...at(u,hi+.356,.268),face,master?1.671:1.428,.36)
        slab('slate',u,.018,0,w,.059,t+.416,0xb29a78,null)
        const width=w*.5-.052
        for(const s of [-1,1]){
          const X=u+s*(w*.5+width*.5+.074)
          // Leaves folded all the way against the exterior reveals.
          slab('oak',X,1.123,.274,width,2.157,.064,paint,head)
          for(let j=0;j<6;j++){
            const m=X+width*((j+.5)/6-.5)
            slab('oak',m,1.12,.315,width/6-.008,2.106,.028,j%3?wood:trim,head)
          }
          for(const h of [.286,1.074,1.913]){
            slab('oak',X,h,.355,width+.01,.114,.067,paint,head)
            for(const i of [-1,1])slab('steel',X+.312*i*width,h,.396,.025,.025,.017,0x82725d,head)
          }
          const m=X+.118*s
          slab('zinc',m,1.157,.389,.086,.115,.039,0x7a6243,head)
          draw('rim','steel',...at(m,1.112,.42),.059,.064,.056,0x755e41,head,0,face)
        }
        if(master){
          for(let j=0;j<4;j++){
            const x1=1.812+j*.077
            draw('tube','ceramic',...at(x1,2.381,.285),.032,.122,.032,0xece4cd,head,H,face)
          }
          for(const h of [2.34,2.438]){
            slab('oak',1.931,h,.211,.392,.046,.051,wood,head)
          }
        }
      }else{
        slab('slate',u,lo-.054,.033,w+.271,.115,t+.196,0xaa8f72,low)
        const nx=ceil(w/.3),ny=side>0?4:3
        for(let j=0;j<=nx;j++){
          const X=a+j*w/nx
          slab('oak',X,y,.035,j%3?.027:.046,hi-lo,.063,paint,head)
          if(j===nx)continue
          const c=X+w/nx*.5
          if(j%2===0)for(const s of [-1,1]){
            const Y=y+(hi-lo)*.5*s
            slab('oak',c,Y-.14*s,.059,.023,.249,.041,wood,head)
          }
        }
        for(let j=0;j<=ny;j++)slab('oak',u,lo+j*(hi-lo)/ny,.041,w,j===0||j===ny?.093:.033,.086,paint,head)
        const panes=axis?1:2
        for(let k=0;k<panes;k++){
          const width=w/panes,X=u+width*(k+.5-panes*.5)
          if(rad()<.091)continue
          gate.pane=glass(head,...at(X,y,-.012),...size(width-.054,hi-lo-.089,.013),axis)
        }
        if(!axis&&side>0){
          const line=rad()<.46?.414:.271
          slab('oak',u,hi-.093,.233,w+.164,.057,.091,wood,head)
          for(let j=0;j<17;j++){
            const h=hi-.123-j*.016
            slab('linen',u,h,.235,w-.133,.018,.03,j%4?0xe2c584:0x947042,head)
          }
          for(const s of [-1,1])slab('wire',u+w*.331*s,hi-.275,.263,.009,line,.007,0x927347,head)
          draw('tube','oak',...at(u,hi-.397,.231),.035,w-.109,.035,trim,head,0,0,H)
        }else if(!axis&&(shoes&&u<0||master&&u>0)){
          attach(head,'gold28',...at(u,2.644,.292),face,.967)
          slab('oak',u,2.648,.31,1.899,.062,.067,wood,head)
        }
      }
      end=b
    }
    stretch(end,inner,0,eaves,'post')
  }
  // Half-brick partitions subdivide the kitchen and sleeping spaces.
  // They break independently of the timber roof frame.
  for(const side of [-1,1]){
    const x=side*B
    function divide(lo,hi,a,b){
      const q=element('panel',x,(hi+lo)*.5,(a+b)*.5,.191,hi-lo,b-a,'plaster',p.tint,
        {axis:1,side,wallType:lo?'lintel':'partition',bearing:false,strength:.529})
      p.panels.push(q);return q
    }
    const door=.755
    const lin=divide(2.177,eaves,-door,door)
    for(const end of [-1,1]){
      const q=divide(0,eaves,end<0?-D:door,end<0?-door:D)
      box('oak',x,1.124,.771*end,.243,2.213,.116,wood,q)
      box('oak',x,.137,end*(D+door)*.5,.23,.201,D-door,wood,q)
      box('slate',x,.108,.767*end,.267,.178,.164,0x897860,q)
    }
    box('oak',x,2.185,0,.249,.123,1.631,trim,lin)
    draw('tube','oak',x,2.16,0,.058,1.467,.056,paint,lin,H)
    for(let j=0;j<10;j++){
      box('linen',x+.082*sin(j*.796),1.399,.617+.097*cos(j*.796),.051,1.416+.104*sin(j*.714),.057,j%3?0x664a33:0x4b3c2a,lin,0,.721*j,.035*sin(j))
    }
  }
  box('floor',0,.003,0,p.w-.041,.063,p.d-.04,0x95836b,null)
  for(let j=-3;j<=3;j++)box('slate',0,.036,j*.691,1.453,.009,.663,0x95846e,null)
  tileRoof28({...ctx,gable28:ear},{eaves,wood,paint:slate,over:master?.52:.434,wall:t,beams:[-U+.29,-B,B,U-.29]})
  const right=master?1:-1
  const range=p.trade==='dorm'?.962:1
  const top=V-t-1.017
  const fire=furniture('stove28',-1.26*right,-V+t+1.189,right*H,1,master?0xf1e4cd:0xffffff,'brick',1.334,
    [.14,-.028,-.007,1.826,.901,1.229])
  const x=fire.x-.34*right,z=fire.z+.556*right
  const y0=fire.y+2.617,h=p.h+.428
  // Connect the stove and roof collar. Keep the high part a separate
  // collider so hits above the kettle land in air unless they hit the pipe.
  const pipe=element('iron',x,(h+1.313)*.5,z,.205,h-1.313,.207,'zinc',0x50443b,{invisible:true,frame:fire.q,strength:.417})
  draw('tube','zinc',x,(h+y0)*.5,z,.104,h-y0+.025,.104,0x563e2b,pipe)
  for(const y of [3.061,3.658,p.h+.056,h-.044])draw('tube','steel',x,y,z,.123,.054,.123,0x827668,pipe)
  draw('conic','steel',x,h+.094,z,.207,.081,.207,0x695748,pipe)
  for(const s of [-1,1])box('zinc',x+s*.09,h+.033,z,.023,.167,.026,trim,pipe)
  const bed=furniture('kang28',-right*bay,-top,0,range,master?0xf2e1ce:0xffffff,'brick',1.362,[0,0,0,2.778,1.928,.741])
  if(p.trade==='dorm')furniture('kang28',right*bay,top,PI,.921,0xa7ad9d,'brick',1.327,[0,0,0,2.771,1.916,.748])
  const bench=master?'exchange28':p.trade==='dorm'?'fitter28':'sewing28'
  const desk=furniture(bench,right*bay,-D+.538,0,p.trade==='seam'?1.055:1,0xffffff,'oak',1.066)
  const wheel=master||shoes||p.trade==='dorm'?'reelcart28':'marline27'
  if(p.trade!=='dorm')furniture(wheel,right*(U-t-.632),D-.814,PI-.141,.972)
  if(p.trade!=='seam')furniture('fuel28',-right*bay,D-.464,PI,.913,0xd2b796)
  else furniture('hamper27',-right*bay,D-.935,PI,.867,0xd5c9ae)
  const standing=new T.Vector3(...p.toWorld(desk.x,0,desk.z+1.485))
  const eye=new T.Vector3(...p.toWorld(desk.x,1.228,desk.z+.521))
  p.taskBench28={standing,eye,q:desk.q}
  if(master){
    p.instrument28=p.taskBench28
    const a=desk.q
    for(let k=0;k<3;k++){
      const xx=desk.x-.514+.083*k,Z=desk.z-.398
      const mid=2.43+k*.038
      rod(a,[xx,1.247,Z+.148],[xx,1.529,Z],.009,'wire',0xa2825d,true)
      const fast=2.261-.06*k,cross=1.812+.077*k,edge=-D+.047
      rod(a,[xx,1.529,Z],[fast,1.551,edge],.009,'wire',0xa2825d,true)
      rod(a,[fast,1.551,edge],[fast,mid,edge],.009,'wire',0xa2825d,true)
      rod(a,[fast,mid,edge],[cross,mid,edge],.009,'wire',0xa2825d,true)
      rod(a,[cross,mid,edge],[cross,2.388,-V-.116],.009,'wire',0xa2825d,true)
      for(const h of [1.617,1.994,2.284])box('zinc',fast,h,edge,.066,.026,.041,0x78573d,a)
    }
  }
  const lamp=element('lamp',.13,2.439,-.211,.218,.221,.205,'steel',0x685444,{invisible:true,ray:true,strength:.106})
  const L=2.451
  rod(lamp,[.13,p.h-.412,-.211],[.13,L+.121,-.211],.009,'wire',0x5b4d43,true)
  draw('tube','zinc',.13,L+.157,-.211,.037,.176,.037,0x81837d,lamp)
  draw('conic','steel',.13,L+.08,-.211,.138,.132,.138,0x254333,lamp)
  draw('rim','zinc',.13,L+.012,-.211,.139,.138,.139,0x918875,lamp,H)
  draw('round','shine',.13,L-.032,-.211,.051,.073,.051,0xeed287,lamp)
  site.lamps.push({part:lamp,x:p.x+.13,y:L-.084,z:p.z-.211,p,level:0,power:master?1.019:.814})
}
