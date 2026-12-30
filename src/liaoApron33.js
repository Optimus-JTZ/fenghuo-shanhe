import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {apron28} from './apron28.js'
const {PI,min,max,sin,cos,abs}=Math,H=PI*.5
const oak=0x765236,iron=0x5b5349,rust=0x82523b,brass=0x9f814f
export function liaoApron33(site){
  const before=site.apron28
  const k=apron28(site.extra27)
  // Keep previous coastal hull/mast and yard inventories intact. The
  // street supplement has its own placement ledger and its own save tail.
  if(before)site.apron28=before
  const {ctx,stats,box,draw,rod,place,rand}=k
  const art=site.street33={stats,structures:[],wires:[],assets:[]}
  function item(model,x,y,z,w,h,d,m='oak',weight=.854,owner=null,ray=false){
    const q=ctx.addPart(ctx.rect(x,y,z,w,h,d),m==='steel'?'iron':m==='slate'?'revetment':'furniture',
      m,m==='steel'?iron:m==='slate'?0x83705c:oak,weight,owner,null,ray)
    q.model=model;q.liao33=true
    if(y<2.16&&!ray)ctx.claim.push([x,z,w*.5,d*.5])
    stats.pieces.push(q)
    return q
  }
  function mount(q,key,x,y,z,a=0,r=1,tone=0xffffff){
    const m=prop19(key),c=cos(a),s=sin(a)
    return draw(q,m.g,m.mat,x-r*(m.u*c+m.v*s),y-r*m.low,z-r*(m.v*c-m.u*s),r,r,r,tone,0,a)
  }
  function set(key,x,z,a=0,r=1,tint=0xffffff,maxR=.683,y=null){
    const o=prop19(key),hx=(abs(cos(a)*o.w)+abs(sin(a)*o.d))*r*.5,hz=(abs(sin(a)*o.w)+abs(cos(a)*o.d))*r*.5
    // The bridge parapets and the service trolley have known surfaces.
    if(y!==null){
      const q=item(key,x,y,z,hx*2,r*(o.h-o.low),hz*2,'oak',1.151)
      mount(q,key,x,y,z,a,r,tint)
      art.assets.push(q)
      return q
    }
    for(let i=0;i<=53;i++){
      const f=maxR*(i/53)**.653,b=i*2.39996,U=x+cos(b)*f,V=z+sin(b)*f
      if([-16,-8,0,8,16].some(c=>abs(c-U)<hx+.981&&V+hz> -30.11&&V-hz<10.735))continue
      if(abs(U-4)<hx+1.087&&abs(V-9)<hz+.913)continue
      if(site.place==='railway22'&&abs(V-11.83)<1.457+hz)continue
      if(!ctx.valid(U,V,hx,hz,.066,true))continue
      const {q}=place(key,U,V,a,r,{pad:.063,rad:0,tint})
      art.assets.push(q)
      return q
    }
    stats.lost.push([key,x,z])
    return null
  }
  function tag(q,label,x,y,z,yaw=0,w=1.561,h=.375){
    const id=site.signs.label(label,2)
    box(q,'oak',x,y,z,w+.088,h+.077,.069,0x503727,0,yaw)
    draw(q,'plane',site.signs.mat,x+.036*sin(yaw),y,z+.036*cos(yaw),w,h,1,new T.Color(id,1,1),0,yaw)
  }
  function bits(x,z,w,d,count,ash=false){
    for(let j=0;j<count;j++){
      const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d,Y=site.y27(X,Z)+.027,R=.017+.054*rand()
      if(!ash&&j%6===0)box(null,'oak',X,Y,Z,.047,.041,.232+.266*rand(),0x9b6b3f,.043,rand()*PI,.038)
      else draw(null,'chip',ash?'brick':'slate',X,Y,Z,R,R*.413,R*1.261,j%3?0x885738:0xa28b71,rand()*.681,rand()*PI,rand()*.24)
    }
  }
  function pillars(q,legs){
    for(const p of legs)p.pierLoad27={legs,base:q}
    q.loss27=legs
    const rec={q,legs}
    art.structures.push(rec)
    return rec
  }
  Object.assign(k,{art,item,mount,set,tag,bits,pillars})
  return k
}
