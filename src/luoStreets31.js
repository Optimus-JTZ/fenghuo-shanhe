import * as T from '../vendor/three.module.js'
import {apron28} from './apron28.js'
import {prop19} from './set19.js'
const {PI,abs,min,max,cos,sin}=Math,H=PI/2
const oldOak=0x724a30
export function streets31(site){
  const k=apron28(site.extra27)
  const {ctx,stats,place,box,draw}=k
  const art=site.street31={shelters:[],rafts:[],fixtures:[],coordinates:[]}
  function item(tag,x,y,z,w,h,d,mat='oak',owner=null,lives=1.062,thin=false){
    const q=ctx.addPart(ctx.rect(x,y,z,w,h,d),mat==='brick'||mat==='slate'?'revetment':'furniture',
      mat,mat==='steel'?0x5c5341:mat==='brick'?0x835946:oldOak,lives,owner,null,thin)
    q.model=tag;q.luo31=true
    if(!thin&&y<2.26)ctx.claim.push([x,z,.5*w,.5*d])
    stats.pieces.push(q)
    return q
  }
  function set(key,x,z,a=0,r=1,c=0xffffff,radius=.634,dock=false){
    const m=prop19(key),u=cos(a),v=sin(a),W=(abs(u*m.w)+abs(v*m.d))*r,D=(abs(v*m.w)+abs(u*m.d))*r
    // Deck clutter sits on the concrete, never on the open water. The
    // bridge rails are existing props with their own collision.
    if(dock){
      if(abs(x)+W*.5>4.218||abs(x)-W*.5<1.108)throw Error('Bridge margin '+key)
      const q=item(key,x,.019,z,W,(m.h-m.low)*r,D,'oak')
      draw(q,m.g,m.mat,x-(u*m.u+v*m.v)*r,.019-m.low*r,z-(u*m.v-v*m.u)*r,r,r,r,c,0,a)
      art.coordinates.push([key,x,z])
      return q
    }
    for(let i=0;i<=54;i++){
      const t=radius*(i/54)**.67,b=i*2.39996
      const X=x+t*cos(b),Z=z+t*sin(b)
      if([-16,-8,0,8,16].some(f=>abs(X-f)<W*.5+.923&&Z-D*.5<10.621&&Z+D*.5> -30.12))continue
      if(abs(X-4)<W*.5+.934&&abs(Z-9)<D*.5+.814)continue
      if(!ctx.valid(X,Z,W*.5,D*.5,.075,true))continue
      const out=place(key,X,Z,a,r,{pad:.073,rad:0,tint:c})
      art.coordinates.push([key,X,Z])
      return out.q
    }
    stats.lost.push([key,x,z])
  }
  function plate(q,x,h,z,label,side=1,w=1.557){
    const id=site.signs.label(label,2),a=side>0?0:PI
    box(q,'oak',x,h,z,w+.077,.414,.062,0x483322)
    draw(q,'plane',site.signs.mat,x,h,z+.034*side,w,.352,1,new T.Color(id,1,1),0,a)
  }
  function cargo(q,key,x,y,z,a=0,r=1,tint=0xffffff){
    const m=prop19(key),u=cos(a),v=sin(a)
    return draw(q,m.g,m.mat,x-(u*m.u+v*m.v)*r,y-r*m.low,z-(u*m.v-v*m.u)*r,r,r,r,tint,0,a)
  }
  function mark(x,z,w,d,N,colour=0xb79a75){
    const mat=site.place==='fields'?'oak':'slate'
    for(let j=0;j<N;j++){
      const X=x+(k.rand()-.5)*w,Z=z+(k.rand()-.5)*d
      if(site.place==='canal'&&abs(Z)<4.48&&abs(X)>4.1)continue
      const F=.027+k.rand()*.103,Y=site.y27(X,Z)+.022
      draw(null,'chip',mat,X,Y,Z,F,F*.316,F*.737,colour,k.rand()*.16,k.rand()*PI,.031)
    }
  }
  Object.assign(k,{item,set,plate,cargo,mark,art})
  return k
}

