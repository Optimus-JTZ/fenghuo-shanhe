import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
const {PI,sin,cos,abs,min,max}=Math,H=PI/2
const wood=0x6f462c,hemp=0xbe975e,steel=0x66503c
function jetty33(k){
  const {site,box,draw,rod,item,tag,set,art}=k,{area}=site
  const X=1.38,top=.135,head=-32.963,end=-48.79,old=area.bounds[2],inside=area.allowed19
  const deck=(x,z)=>z<=head&&z>=end&&abs(x-X)<1.611
  // Grade reaches the original rock lip. Seaward of that, only the
  // width of the forty-two original timber boards remains traversable.
  const surface=(x,z)=>deck(x,z)?top:-Infinity
  area.bounds[2]=end
  area.allowed19=(x,z)=>z>=old?inside(x,z):z>head?abs(x-X)<9.013:deck(x,z)
  const fixed=(x,y,z,w,h,d,ray=false)=>{
    const q=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d))
    q.staticRail27=true;q.pier33=true;q.strike='timber'
    if(ray)q.rayOnly=true
    else area.solids.push(q)
    area.boxes.push(q)
    return q
  }
  const planks=[]
  for(let i=0;i<42;i++){
    const z=-33.153-i*.388
    planks.push(fixed(X,.034,z,3.814,.202,.382,true))
    for(const a of [-1,1]){
      const x=X+1.537*a
      draw(null,'tube','steel',x,top+.018,z,.019,.021,.019,steel)
      if(i%3===1)box(null,'oak',X,top+.017,z,2.855,.032,.061,wood)
    }
  }
  const rails=[]
  for(const a of [-1,1]){
    const x=X+1.854*a
    for(let j=0;j<7;j++){
      const z=-33.153-j*2.328
      for(let i=0;i<7;i++)draw(null,'tube','oak',x,.712+.029*i,z,.169,.026,.169,hemp)
      draw(null,'tube','zinc',x,.965,z,.158,.072,.161,steel)
      rails.push(fixed(x,.566,z,.312,.891,.318))
      const length=j===6?1.848:2.328
      if(j===6){
        draw(null,'tube','oak',x,-.913,z-length,.153,3.838,.148,wood)
        rod(null,[x,.868,z],[x,.871,z-length],.026,'oak',hemp)
      }
      box(null,'oak',x,.242,z-length*.5,.126,.142,length,wood)
      rails.push(fixed(x,.45,z-length*.5,.115,.685,length))
    }
    const endZ=-48.967
    if(a>0){
      box(null,'oak',X,.281,endZ,3.886,.152,.149,wood)
      rod(null,[X-1.856,.819,endZ],[X+1.856,.819,endZ],.023,'oak',hemp)
    }
    box(null,'oak',X+1.568*a,-.041,-41.123,.181,.246,16.184,0x503829)
  }
  rails.push(fixed(X,.462,-48.989,3.85,.74,.108))
  const pier=site.pier33={surface,near:head,far:end,deck:top,x:X,planks,rails}
  // Mooring posts and a shielded lamp leave the centre open, including
  // for a stretcher and its return turn at the end post.
  const post=item('shoreBell33',.147,top,-45.641,.247,2.443,.253)
  draw(post,'tube','oak',post.X,post.Y,post.Z,.093,post.H,.091,wood)
  box(post,'oak',post.X+.136,top+2.286,post.Z,.829,.087,.094,wood)
  rod(post,[post.X,top+1.916,post.Z],[post.X+.401,top+2.29,post.Z],.046,'oak',wood,true)
  const lit=item('pierLight33',.543,top+1.494,-45.641,.308,.636,.305,'steel',.318,post,true)
  const lantern=prop19('oilbox29')
  draw(lit,lantern.g,lantern.mat,.543,top+1.504,-45.641,.984,.984,.984,0xffdaac,0,.07)
  draw(lit,'round','shine',.543,top+1.727,-45.633,.068,.094,.064,0xffb56a)
  rod(lit,[.543,top+1.976,-45.641],[.543,top+2.266,-45.641],.013,'wire',steel)
  for(let j=0;j<9;j++)draw(post,'rim','oak',.142,top+1.024+.027*j,-45.641,.117,.12,.11,hemp,H)
  set('marline27',.293,-40.412,.08,.873,0xe2c99e,0,top)
  set('eelcreel30',2.566,-37.374,.041,.788,0xf7e1c8,0,top)
  set('hamper27',2.578,-43.513,.244,.856,0xe5c7a5,0,top)
  pier.lit=lit;pier.post=post
}
function saltbed(k,x,z){
  const {item,draw,box,rod,rand,site,art}=k
  const deck=item('saltTray33',x,-.048,z,2.736,.656,1.405)
  for(let a of [-1,1]){
    for(let b of [-1,1])box(deck,'oak',x+1.247*a,.279,z+.602*b,.118,.647,.124,wood)
    box(deck,'oak',x,.462,z+.599*a,2.734,.129,.118,wood)
    box(deck,'oak',x+1.302*a,.562,z,.096,.162,1.397,0x8e643e)
  }
  for(let j=-5;j<=5;j++)box(deck,'oak',x+j*.231,.521,z,.229,.039,1.297,j%3?0x846141:0x71553b)
  for(let j=0;j<3;j++){
    const X=x+(j-1)*.796
    const q=item('rockSalt33',X,.612,z,.714,.365,1.123,'slate',.387,deck)
    draw(q,'round','plaster',X,.633,z,.373,.236,.541,0xd6d2bf)
    for(let i=0;i<38;i++){
      const a=PI*i*.764,r=rand()**.543,h=.881-r*r*.218,w=.029+.068*rand()
      draw(q,'chip','plaster',X+.322*r*sin(a),h,z+.439*r*cos(a),w,w*.656,w,i%3?0xe1dbc2:0xc5bda8,rand(),a)
    }
  }
  art.saltbed=deck
}
export function coast33(k){
  const {set,bits,bank}=k
  jetty33(k)
  saltbed(k,-4.129,-8.488)
  set('saltbin33',4.385,-8.086,.054,.922)
  set('mendstool30',-2.801,2.494,-.213)
  set('eelcreel30',-5.997,1.868,.169)
  set('fishyoke30',4.724,1.723,.047)
  set('seinerack30',-4.244,-13.612,-.036)
  set('oarbench30',-4.666,-28.993,.121,.869)
  set('quaybitts30',-2.531,-29.126,.181,.816)
  set('reedcoat30',-11.898,-8.834,H,.93)
  set('caulking30',-12.229,12.386,.244)
  set('marline27',12.177,8.117,-.439)
  set('fishmonger30',4.596,11.774,.093)
  set('quaycapstan30',-6.465,11.664,.021,.852)
  set('hamper27',5.771,-18.424)
  set('casks27',12.263,-21.69,.157)
  set('saltbin33',-22.833,10.806,.183,.931,0xf5d4b6)
  set('seinerack30',20.818,10.776,-.133,.864)
  set('mendstool30',25.289,10.482,.016)
  bits(-4.294,-8.71,3.663,2.832,31)
  bits(4.311,1.495,3.721,2.167,34)
}
