import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
const {PI,abs,sin,cos,max,min,ceil}=Math,H=PI*.5
const oak=0x764628,tan=0xbd8d51,iron=0x645349
let keyMetal,ring
// The cloves drawer is the original half-open drawer. Its printed label,
// pull and relative depth are taken from the authored cabinet itself.
function keyRing31(site){
  const p=site.plots[0],q=p.furniture.find(q=>q.herbs27)
  if(!q||q.level!==0)throw Error('Missing original medicine cabinet')
  const o=prop19('herbs27'),t=q.herbs27
  const [u,y,v]=o.cards.find(a=>a[3]===20)
  const C=cos(t.a),S=sin(t.a),r=t.scale
  const x=t.x+((u-o.u)*C+(v+.029-o.v)*S)*r
  const z=t.z+((v+.029-o.v)*C-(u-o.u)*S)*r
  const Y=t.y+(y-.088)*r
  keyMetal??=new T.MeshStandardMaterial({roughness:.434,metalness:.524})
  keyMetal.name='仁和 · 黃銅鑰匙'
  ring??=new T.TorusGeometry(1,.137,8,32)
  const key31=[]
  function emit(geo,i,j,k,w,h,d,color,a=0,rx=0,tilt=0,m=keyMetal){
    const rec=site.fabric.emit(p,geo,m,x+C*i+S*k,Y+j,z+C*k-S*i,w,h,d,color,q,rx,t.a+tilt,a)
    key31.push(rec)
    return rec
  }
  const light=0xffd590,gold=0xe2ab56,dark=0xa47136
  emit(ring,0,-.053,.009,.047,.049,.043,gold,0,.236)
  emit(ring,0,-.013,.009,.015,.025,.017,dark,0,.064,H)
  for(const [index,a,length]of [[0,-.424,.111],[1,-.033,.172],[2,.419,.133]]){
    const c=cos(a),s=sin(a),h=index===1?.032:.026
    const Z=.013+.005*index
    function put(shape,i,j,k,w,y,d,col,rot=0,rx=0,m=keyMetal){
      return emit(shape,c*i+s*(j+.082),-c*(j+.082)+s*i-.013,k+Z,w,y,d,col,a+rot,rx,0,m)
    }
    put(ring,0,0,0,h*.798,h,h,gold)
    put('tube',0,h+.5*length,0,.006,length,.006,light)
    for(let i=0;i<3;i++)put('tube',0,h+.009+i*.006,0,.0095,.004,.0095,i===1?light:dark)
    for(let j=0;j<4;j++){
      if((index+j)%3===1)continue
      const w=.018+.004*((j+index)%3)
      put('box',.5*w,h+length-.007-j*.01,.001,w,.009,.009,gold)
    }
    if(index===1){
      // The longer front-door key has a faded vermilion thread.
      for(let j=0;j<6;j++)put('tube',0,.059+j*.004,0,.009,.0046,.009,0xbf3723,0,0,'linen')
      for(const sign of [-1,1])put('box',sign*.013,.087,.002,.005,.059,.005,0xd14429,.38*sign,0,'linen')
    }
  }
  const [X,,Z]=p.toWorld(x,Y,z)
  const standing=new T.Vector3(X+1.037*S,0,Z+1.037*C)
  const eye=new T.Vector3(X+.012*S,Y-.151,Z+.012*C)
  ;(site.luo31??={}).dispensary31={p,q,standing,eye,key31}
}
function tray(k,q,x,h,z,r,kind){
  const {draw,box,rod,rand}=k
  draw(q,'tube','oak',x,h,z,r,.043,r,0x9d7346)
  for(let j=0;j<4;j++)draw(q,'rim','oak',x,h+.017+j*.013,z,r,r,r,tan,H)
  const colour=[0x6b7341,0x994633,0xb7995a][kind]
  for(let j=0;j<33;j++){
    const a=rand()*PI*2,s=(r-.059)*Math.sqrt(rand()),U=x+s*cos(a),Z=z+s*sin(a)
    const Y=h+.031+.029*rand()
    if(kind===0)draw(q,'chip','oak',U,Y,Z,.018,.012,.071,colour,.17,rand()*PI)
    if(kind===1)draw(q,'round','oak',U,Y,Z,.013,.017,.022,j%3?colour:0x793322,.167,j)
    if(kind===2)draw(q,'tube','oak',U,Y,Z,.032,.017,.03,j%3?colour:0xd0bc8a,.23,rand(),.36)
  }
}
function curing(k,x,z,s){
  const {draw,box,rod,rand,item,plate,art}=k
  const W=3.727,D=1.837,Ht=2.986
  const top=item('herbShelter31',x,Ht-.182,z,W+.226,.188,D+.332,'oak',null,1.131)
  const legs=[]
  top.shade27=[x,z,W*.5,D*.5,.892,99,54,38]
  for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+a*W*.5,Z=z+b*D*.5
    const post=item('caneFoot31',X,-.014,Z,.138,Ht-.168,.143,'oak',null,.779)
    post.pierLoad27={base:top,legs};legs.push(post)
    draw(post,'tube','oak',X,(Ht-.196)*.5,Z,.067,Ht-.168,.064,tan)
    for(let j=0;j<7;j++)draw(post,'tube','oak',X,.241+j*.38,Z,.073,.03,.073,0x7c6738)
    for(let j=0;j<5;j++)draw(post,'rim','oak',X,Ht-.342+.024*j,Z,.08,.088,.075,0x996031,H)
    rod(post,[X,Ht-.758,Z],[X-.627*a,Ht-.138,Z],.036,'oak',oak)
    rod(post,[X,Ht-.645,Z],[X,Ht-.138,Z-.47*b],.043,'oak',oak)
  }
  for(const a of [-1,1]){
    box(top,'oak',x,Ht-.074,z+a*D*.5,W+.198,.148,.091,oak)
    box(top,'oak',x+a*W*.5,Ht-.074,z,.103,.141,D+.129,oak)
    for(let i=0;i<21;i++){
      if(a*s>0&&i===4)continue
      const X=x+(i-10)*.192
      const tint=i%5<2?(s<0?0x737b66:0x665648):0xc9b586
      box(top,'linen',X,Ht+.121,z+a*.513,.193,.041,1.176,tint,.329*a)
      if(i%4===0)box(top,'oak',X,Ht+.063,z+a*.513,.052,.071,1.183,tan,.329*a)
      box(top,'linen',X,Ht-.142,z+a*1.061,.196,.197+rand()*.136,.026,tint,.064*a)
    }
    draw(top,'tube','oak',x,Ht+.271,z,.046,W+.335,.047,oak,0,0,H)
    plate(k,top,s<0?'仁和晾藥':'藥材過秤',x,Ht-.467,z+a*1.068,a,1.607)
    for(const b of [-1,1])rod(top,[x+.652*b,Ht-.267,z+a*1.068],[x+.652*b,Ht-.057,z+a*.864],.013,'oak',oak)
  }
  const base=item('caneTable31',x,.017,z,2.812,.926,1.093)
  for(let a of [-1,1]){
    for(let b of [-1,1])box(base,'oak',x+a*1.273,.436,z+b*.433,.084,.871,.085,oak)
    box(base,'oak',x,.336,z+a*.433,2.65,.097,.081,0x7f5a36)
  }
  for(let j=0;j<9;j++)box(base,'oak',x,.88,z+(j-4)*.117,2.807,.107,.112,j%3?0x885d35:0x916943)
  for(let j=0;j<3;j++){
    const X=x+(j-1)*.873,R=.351+.03*rand()
    const q=item('drugTray31',X,.945,z,.839,.127,.837,'oak',base,.362)
    tray(k,q,X,.965,z,R,j)
  }
  for(let i=-3;i<=3;i++){
    const X=x+i*.413,Z=z-.636,h=2.553-.299*rand()
    rod(top,[X,Ht-.054,Z],[X,h,Z],.009,'oak',tan)
    for(let j=0;j<9;j++){
      const a=j*.81,r=rand()*.119
      rod(top,[X,h,Z],[X+r*cos(a),h-.268-.12*rand(),Z+r*sin(a)],.017,'oak',j%3?0xbe9f71:0x8d7048)
    }
    draw(top,'rim','oak',X,h-.113,Z,.065,.064,.069,oak,H)
  }
  art.herbs={top,legs,base}
}
export function streetOld31(k){
  const {site,set,bank,mark}=k
  keyRing31(site)
  curing(k,-4.269,-14.407,-1)
  set('parasol30',3.642,3.672,-.167,.942)
  set('teayoke30',-3.511,3.906,-.137)
  set('teahearth27',2.478,5.894,.092,.885)
  set('hamper27',-2.061,5.117,-.197,.959)
  set('reelcart28',-2.536,7.101,.123,.863)
  set('teahouse30',11.943,3.067,.039,.991)
  set('bench29',14.341,3.893,-H,.931)
  set('herbs30',4.075,-14.082,-.045)
  set('rickshaw30',-11.935,-20.918,-.221)
  set('reelcart28',-5.784,-4.487,.327)
  set('casks27',12.387,-20.357,-.086,.953)
  set('hamper27',4.883,-18.563)
  set('rolls28',3.877,-7.654,.297)
  set('balance27',-4.992,-7.149,-.117)
  set('paddy27',-12.739,-9.931,.049,.944)
  set('cases29',-4.123,7.801,-.173,.914)
  set('reedcoat30',-12.217,2.109,.123)
  set('pickles28',12.377,-10.379,-.044,.936)
  set('quaygrain30',-4.431,-30.47,.251)
  set('ragfence30',4.536,-30.817,.106)
  set('marline27',-5.369,-18.843,.191)
  set('hamper27',-2.572,-17.587,-.071)
  set('braid27',5.62,-17.432,-H,.949)
  set('rakes28',12.536,-30.204,.142)
  set('casks27',-12.635,-30.239,.127)
  bank(6.348,-16.451,true,5.876,.589,true)
  bank(-14.603,-19.879,true,4.783,.802,true)
  mark(-4.136,-13.226,4.117,2.871,55)
  mark(4.659,2.346,3.861,2.748,37)
}
