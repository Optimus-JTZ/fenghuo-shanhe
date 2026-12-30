import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
import {hanging30} from './taiStalls30.js'
const {sin,cos,abs,min,max,PI}=Math,H=PI/2
const iron=0x50504b,verdigris=0x475752,oak=0x75432c,brass=0xb39259
let news
// Short fictional columns on relief work. The same plate is seen on
// the newspaper trolley and the loose sheets caught along the drain.
function newspaper(){
  if(news)return news
  const map=texture(512,704,(c,w,h)=>{
    const rand=rng(19370813)
    c.fillStyle='#d5c7a5';c.fillRect(0,0,w,h)
    c.strokeStyle='#584d3f';c.lineWidth=4;c.strokeRect(17,19,w-34,h-38)
    c.fillStyle='#382d22';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 72px KaiTi,STKaiti,SimSun,serif'
    c.fillText('報 街 浜',w*.5,73)
    c.font='bold 22px SimSun,serif';c.fillText('日三十月八　年六十二國民',w*.5,132)
    c.fillRect(22,153,w-44,5)
    for(const [j,str]of ['工友護送傷員','里弄借出門板','碼頭招募車伕'].entries()){
      const x=w-54-j*156
      c.font='bold 29px SimSun,serif'
      for(let i=0;i<str.length;i++)c.fillText(str[i],x,196+i*37)
      c.fillRect(x+29,156,2,491)
      for(let i=0;i<8;i++)for(let t=0;t<42;t++){
        if(i<2&&t<21||rand()<.083)continue
        c.fillRect(x+12-i*17,175+t*11.44,8+rand()*5,6.26)
      }
    }
    for(let j=0;j<3600;j++){
      c.fillStyle=j%2?'#3d301d19':'#f9e5b536'
      c.fillRect(w*rand(),h*rand(),1+rand()*9,1+rand()*2)
    }
  },false)
  news=new T.MeshStandardMaterial({map,roughness:.891,side:T.DoubleSide})
  news.name='虬江 · 街報散頁'
  return news
}
function lamp33(k,x,z,h,side){
  const {draw,item,box,rod,tag}=k
  const base=item('bridgeFoot33',x,-.027,z,.469,.551,.471,'slate',1.629)
  const q=item('bridgeStandard33',x,.524,z,.189,h-.524,.196,'steel',1.171,base)
  box(base,'slate',x,.167,z,.465,.376,.463,0x998b78)
  draw(base,'conic','zinc',x,.429,z,.191,.189,.187,verdigris)
  draw(q,'tube','zinc',x,q.Y,z,.086,q.H,.089,verdigris)
  for(const y of [.617,.738,1.392,h-.586,h-.193,h-.026]){
    draw(q,'tube','steel',x,y,z,.123,.067,.122,iron)
    draw(q,'rim','zinc',x,y+.039,z,.118,.118,.121,brass,H)
  }
  for(let j=0;j<9;j++){
    const a=j*PI*2/9
    draw(q,'tube','zinc',x+.09*sin(a),1.049,z+.09*cos(a),.012,.61,.012,iron)
  }
  draw(q,'round','zinc',x,h+.072,z,.123,.144,.126,verdigris)
  const X=x+side*1.069,Y=h-.711
  const hood=item('bridgeSconce33',X,Y-.267,z,.513,.607,.518,'steel',.458,q)
  let tail=[x,h-.652,z]
  for(let i=1;i<=19;i++){
    const f=i/19,next=[x+1.091*side*f,h-.658+.555*sin(PI*f*.848),z]
    rod(q,tail,next,.027,'zinc',iron)
    tail=next
  }
  for(let b of [-1,1]){
    const v=z+.048*b
    draw(q,'rim','zinc',x+side*.334,h-.494,v,.157,.151,.159,0x776751)
    rod(q,[x,h-.189,v],[X,h-.383,v],.014,'steel',iron)
  }
  draw(hood,'conic','zinc',X,Y+.213,z,.243,.147,.239,verdigris)
  draw(hood,'tube','zinc',X,Y+.303,z,.081,.104,.081,brass)
  draw(hood,'round','glass',X,Y-.014,z,.173,.201,.173,0xf6dbac)
  draw(hood,'round','shine',X,Y+.044,z,.057,.084,.056,0xf1ad5c)
  for(let j=0;j<7;j++){
    const a=j*2*PI/7
    rod(hood,[X+.205*cos(a),Y+.139,z+.205*sin(a)],[X+.113*cos(a),Y-.209,z+.113*sin(a)],.009,'steel',iron)
  }
  draw(hood,'rim','steel',X,Y-.211,z,.132,.132,.132,iron,H)
  if(side===1){
    tag(q,'西哨',x+.387,2.468,z+.152,0,.938,.342)
    rod(q,[x,2.277,z],[x+.619,2.452,z+.106],.043,'steel',iron,true)
  }
  return {q,base,hood}
}
function streetwire(k){
  const {item,box,draw,rod,art}=k
  const z=-4.948,Ht=5.041
  const left=lamp33(k,-4.173,z,Ht,1),right=lamp33(k,4.247,z,Ht,-1)
  // Both leads hang on the street side of the bracket, clear of the
  // glass bowls. Only an actual hit on one of the sagging wires counts.
  const cable=item('bridgeSpan33',.037,Ht-.816,z+.52,8.453,.602,.282,'steel',.164,null,true)
  const segments=[],candidate=new T.Vector3()
  cable.box.surfaceTrace=(ray,point)=>{
    let closest=Infinity
    for(const [a,b]of segments){
      if(ray.distanceSqToSegment(a,b,candidate)>.000289)continue
      const d=ray.origin.distanceToSquared(candidate)
      if(d<closest){closest=d;point.copy(candidate)}
    }
    return Number.isFinite(closest)
  }
  left.q.carries27=[cable];right.q.carries27=[cable]
  for(let n of [-1,1]){
    const Z=z+.52+n*.113
    let start=[left.q.X,Ht-.249,Z]
    for(let i=1;i<=26;i++){
      const t=i/26,X=left.q.X+t*(right.q.X-left.q.X)
      const h=Ht-.249-t*(1-t)*(1.722+n*.309)
      const b=[X,h,Z]
      segments.push([new T.Vector3(...start),new T.Vector3(...b)])
      rod(cable,start,b,.012,'wire',iron)
      start=b
    }
    for(const post of [left.q,right.q]){
      if(n===1)rod(post,[post.X,Ht-.307,z],[post.X,Ht-.307,z+.712],.026,'steel',iron)
      draw(post,'tube','ceramic',post.X,Ht-.237,Z,.041,.157,.041,0xc1b69b)
    }
  }
  art.span={left,right,cable}
}
function west(k){
  const {item,draw,rod,box,pillars,tag}=k
  const x=-4.272,z=-14.128,h=3.126
  const top=item('cornerAwning33',x,h,z,4.059,.149,2.449)
  const legs=[]
  for(let a of [-1,1])for(let b of [-1,1]){
    const X=x+1.836*a,Z=z+1.028*b
    const q=item('marketPost33',X,-.028,Z,.133,h+.028,.136)
    legs.push(q)
    box(q,'oak',X,q.Y,Z,q.W,q.H,q.D,oak)
    box(q,'zinc',X,.334,Z,.166,.373,.167,iron)
    rod(q,[X,h-.711,Z],[X-.642*a,h+.053,Z],.071,'oak',oak,true)
    rod(q,[X,h-.597,Z],[X,h+.054,Z-.469*b],.071,'oak',oak,true)
  }
  pillars(top,legs)
  top.shade27=[x,z,1.976,1.127,.817,111,58,43]
  for(let a of [-1,1]){
    box(top,'oak',x,h+.04,z+1.071*a,4.003,.142,.162,oak)
    for(let j=-9;j<=9;j++){
      if(j===4&&a===1)continue
      const X=x+j*.216
      box(top,'linen',X,h+.343,z+.639*a,.22,.062,1.393,j%4<2?0x855038:0x70644e,.331*a)
      if(j%3===1)box(top,'oak',X,h+.25,z+.639*a,.076,.099,1.41,oak,.331*a)
    }
  }
  tag(top,'寄物',x-.408,h-.343,z+1.191,0,1.363,.379)
  for(let u of [-1,1])rod(top,[x-.411+.476*u,h-.286,z+1.167],[x-.411+.476*u,h+.024,z+1.106],.015,'steel',iron)
  const flag=hanging30(k,top,x-1.823,h-.086,z,1.884,1.293,0x87503e,H,true)
  flag.mesh.name='八字橋 · 車棚掛簾'
}
function river33(k){
  const {box,draw,rod,site,mount}=k
  // +/- 21.5 m are outside both outer footways but inside the old
  // mooring cavities. No boat or prop stands on a playable water plane.
  for(const a of [-1,1]){
    const x=a*21.47
    mount(null,'basketboat31',x,-2.068,.077*a,a>0?.164:PI+.107,.993,a>0?0xc4ac92:0xe8cfb8)
    const Z=4.271*a
    let lead=[x+.384*a,-1.527,2.148*a]
    for(let j=1;j<=9;j++){
      const f=j/9,next=[x+.384*a+a*1.572*f,-1.527+2.137*f-.716*f*(1-f),2.148*a+2.123*f*a]
      rod(null,lead,next,.016,'oak',0xba9056)
      lead=next
    }
  }
}
export function bridge33(k){
  const {set,box,draw,item,rod,art,tag,bits,rand}=k
  river33(k);streetwire(k);west(k)
  art.press=set('presscart33',-3.513,.253,H,1,0xffffff,0,.012)
  set('cases29',3.429,-.58,-.112,.923,0xe3c391,0,.01)
  set('marline27',3.587,.748,.147,1,0xe4c9ad,0,.015)
  const mat=newspaper()
  for(let i=0;i<9;i++){
    const x=-2.935+.517*sin(i*.996),z=.581+.398*i
    draw(null,'plane',mat,x,.023+.0009*i,z,.231,.316,1,0xefe0c1,-H,i*.433)
  }
  set('teayoke30',-4.179,-8.613,-.131)
  set('mail33',-4.33,-14.46,.016)
  set('hamper27',-3.177,-13.38)
  set('books27',-5.351,-13.527,.069)
  set('rickshaw30',4.862,-13.859,.568,.864,0xe7c9a8)
  set('casks27',-5.476,-18.829,.103,.869)
  set('cases29',-3.461,-18.617,.146)
  set('pliers32',12.046,-9.141,-.071)
  set('hydrant33',14.983,-7.271,H,.893)
  set('woundcase27',-17.741,-21.786,H,.937)
  set('ticketdesk31',-11.549,13.483,.077)
  set('umbrella31',12.494,14.447,.106)
  set('buckets31',11.738,5.514,-.161)
  set('fuel28',-12.764,-25.506,.038)
  set('oarbench30',12.376,-25.437,-.117)
  set('stockwheels29',-4.227,-29.518)
  set('fitter28',4.029,-29.725,.083)
  bits(-3.227,-8.38,4.218,2.113,44,true)
  bits(4.678,-14.186,3.281,3.941,42,true)
}
