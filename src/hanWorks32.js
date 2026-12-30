import * as T from '../vendor/three.module.js'
import {apron28} from './apron28.js'
import {prop19} from './set19.js'
const {sin,cos,PI,abs,min,max,hypot}=Math,H=PI/2
const rust=0x8b5f3d,iron=0x55504a,oak=0x714528,brass=0xc19255
export function works32(site){
  const k=apron28(site.extra27)
  const {ctx,place,stats,box,draw,rod,rand}=k
  const art=site.hanWorks32={supports:[],loads:[],assets:[]}
  function item(tag,x,y,z,w,h,d,mat='oak',life=.967,owner=null,ray=false){
    const q=ctx.addPart(ctx.rect(x,y,z,w,h,d),mat==='slate'?'revetment':mat==='steel'?'iron':'furniture',
      mat,mat==='steel'?iron:mat==='slate'?0x8a7c69:oak,life,owner,null,ray)
    q.model=tag;q.han32=true;stats.pieces.push(q)
    if(y<1.94&&!ray)ctx.claim.push([x,z,w*.5,d*.5])
    return q
  }
  function set(key,x,z,a=0,r=1,c=0xffffff,distance=.701){
    const m=prop19(key)
    const U=r*.5*(abs(m.w*cos(a))+abs(m.d*sin(a))),V=r*.5*(abs(m.d*cos(a))+abs(m.w*sin(a)))
    for(let i=0;i<=47;i++){
      const d=distance*(i/47)**.621,s=i*2.39996,u=x+d*cos(s),v=z+d*sin(s)
      if([-16,-8,0,8,16].some(x0=>abs(u-x0)<U+1.012&&v-V<10.242&&v+V> -30.319))continue
      if(abs(u-4)<U+1.024&&abs(v-9)<V+1.16)continue
      if(site.place==='whRail18'&&min(abs(u+12),abs(u+23.8))<U+1.456&&v-V<16.1)continue
      if(!ctx.valid(u,v,U,V,.092,true))continue
      const y=site.place==='whBank18'&&v< -12.49?.047:site.y27(u,v)
      const result=place(key,u,v,a,r,{pad:.091,rad:0,tint:c,base:y})
      art.assets.push(result)
      return result.q
    }
    stats.lost.push([key,x,z])
  }
  function plate(q,name,x,y,z,w=1.784,h=.426,a=0){
    box(q,'oak',x,y,z,w+.122,h+.109,.067,0x4b331f,0,a)
    draw(q,'plane',site.signs.mat,x+.038*sin(a),y,z+.038*cos(a),w,h,1,new T.Color(site.signs.label(name,3),1,1),0,a)
  }
  function mount(q,key,x,y,z,a=0,r=1,color=0xffffff){
    const m=prop19(key),c=cos(a),s=sin(a)
    return draw(q,m.g,m.mat,x-(m.u*c+m.v*s)*r,y-m.low*r,z-(m.v*c-m.u*s)*r,r,r,r,color,0,a)
  }
  function foothold(x,z,tall,steel=true){
    const Y=site.place==='whBank18'&&z< -12.594?.044:site.y27(x,z)-.036
    const foot=item('masonryBoot32',x,Y,z,.339,.317-Y,.339,'slate',1.546)
    const leg=item('frameLeg32',x,.317,z,.177,tall-.317,.187,steel?'steel':'oak',steel?1.321:.883,foot)
    box(foot,'slate',x,foot.Y,z,.339,foot.H,.344,0xa08c72)
    box(foot,'steel',x,.294,z,.306,.052,.307,0x7e604f)
    for(const a of [-1,1])for(const b of [-1,1])draw(foot,'tube','zinc',x+a*.117,.339,z+b*.116,.018,.071,.018,0x967153)
    const mat=steel?'zinc':'oak'
    if(steel){
      box(leg,mat,x,leg.Y,z,.059,leg.H,.171,iron)
      for(const a of [-1,1])box(leg,mat,x,leg.Y,z+a*.077,.178,leg.H,.039,a>0?0x635d57:0x4b5651)
    }else draw(leg,'tube','oak',x,leg.Y,z,.092,leg.H,.09,0x7d5033)
    for(const y of [.398,tall-.772,tall-.174]){
      box(leg,'steel',x,y,z,.205,.124,.224,iron)
      for(const d of [-1,1])draw(leg,'tube','steel',x+.062*d,y,z+.116,.014,.021,.014,brass,H)
    }
    return {foot,leg}
  }
  function load(q,members){
    const legs=members.map(m=>m.leg),feet=members.map(m=>m.foot)
    for(const post of legs)post.pierLoad27={base:q,legs}
    q.loss27=legs
    const result={top:q,legs,feet}
    art.supports.push(result)
    return result
  }
  function gravel(x,z,w,d,n,wood=false){
    for(let j=0;j<n;j++){
      const X=x+w*(rand()-.5),Z=z+d*(rand()-.5),r=.022+rand()*.081
      const y=site.place==='whBank18'&&Z< -12.594?.064:site.y27(X,Z)+.024
      if(wood&&j%5===0)box(null,'oak',X,y,Z,.092,.029,r*4+.268,rust,.003,rand()*PI,.018)
      else draw(null,'chip',wood?'oak':'slate',X,y,Z,r*.867,r*.41,r*1.431,wood?0x947154:j%3?0x817262:0x938876,.097,rand()*PI,.081)
    }
  }
  Object.assign(k,{set,item,plate,mount,load,foothold,gravel,art})
  return k
}

