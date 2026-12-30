// Per-location street furniture. Origin and all distances are metres; positive
// Z faces the player on the normal south approach. Keep the five approaches,
// cross streets, door turns and first-aid rendezvous navigable.
import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {additions28} from './additions28.js'
import {annex27} from './annex27.js'
import {tram27} from './tram27.js'
import {rooms27} from './indoor27.js'
import {dressFronts27} from './frontage27.js'
import {margins27} from './margins27.js'
import {rng} from './materials.js'
const {abs,cos,sin,max,min,floor,ceil,hypot,PI}=Math,H=PI/2
const V=T.Vector3
export function elevations27(site){
  const planes=[]
  site.root.traverse(o=>{
    const g=o.geometry
    if(!g||g.type!=='PlaneGeometry'||g.attributes.position.count<7000||!o.material?.map||o.material.map.name?.includes('water'))return
    const p=g.attributes.position,n=g.parameters.widthSegments,m=g.parameters.heightSegments
    const x=p.getX(0),z=p.getZ(0),dx=(p.getX(n)-x)/n,dz=(p.getZ(m*(n+1))-z)/m
    if(dx<.01||dz<.01||p.getY(floor(p.count/2))<-.76||abs(p.getY(0))>32)return
    planes.push({p,n,m,x,z,dx,dz})
  })
  const bridge=site.place==='bridge'||site.place==='canal'
  return (x,z)=>{
    for(const t of planes){
      const u=(x-t.x)/t.dx,v=(z-t.z)/t.dz,i=floor(u),j=floor(v)
      if(i<0||j<0||i>=t.n||j>=t.m)continue
      const a=u-i,b=v-j,k=j*(t.n+1)+i,p=t.p,s=k+t.n+1
      return a+b<1?p.getY(k)*(1-a-b)+p.getY(k+1)*a+p.getY(s)*b:
        p.getY(s+1)*(a+b-1)+p.getY(s)*(1-a)+p.getY(k+1)*(1-b)
    }
    return bridge&&abs(z)<4.12?0:-.0019
  }
}
function reservation27(site){
  const {area,plots,place}=site
  const [x0,x1,z0,z1]=area.bounds
  const doors=[]
  const claim=[]
  const water=place==='bridge'||place==='canal'?4.41:place==='lock17'?3.465:0
  for(const p of plots){
    claim.push([p.x,p.z,p.hx+.118,p.hz+.118])
    for(const door of p.doors){
      const x=door.x,z=door.z
      if(Number.isFinite(x+z))doors.push([x,z])
    }
  }
  for(const b of area.solids){
    if(b.disabled||b.rayOnly||b.min.y>2.15||b.max.y<.09||b.part19)continue
    const x=(b.min.x+b.max.x)*.5,z=(b.min.z+b.max.z)*.5
    claim.push([x,z,b.max.x-x,b.max.z-z])
  }
  const floor=site.y27=elevations27(site)
  const valid=(x,z,hx,hz,pad=.129,permit=false)=>{
    if(x-hx<x0+.26||x+hx>x1-.26||z-hz<z0+.28||z+hz>z1-.28)return false
    if(water&&abs(z)-hz<water)return false
    if(!permit){
      if(abs(x)-hx<1.235||abs(abs(x)-8)-hx<1.114||abs(abs(x)-16)-hx<1.112)return false
      if(abs(x)<9.95&&min(abs(z-9),abs(z-4),abs(z+6),abs(z+14))-hz<.847)return false
      if(abs(z+22)<1.129+hz&&abs(x)<17.82)return false
      if(abs(x-4)<1.234+hx&&abs(z-9)<1.667+hz)return false
      if(abs(x)<3.54+hx&&z+hz>6.912)return false
    }
    for(const [a,b]of doors)if(abs(x-a)<1.047+hx&&abs(z-b)<1.048+hz)return false
    for(const [a,b,w,d]of claim)if(abs(x-a)<hx+w+pad&&abs(z-b)<hz+d+pad)return false
    const y=floor(x,z)
    if(y<-.136||y>.36)return false
    for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
      const base=floor(x+i*hx*.89,z+j*hz*.89)
      if(abs(base-y)>.093)return false
    }
    return true
  }
  const pick=(x,z,hx,hz,maxRange=2.63,permit=false,pad=.129)=>{
    if(valid(x,z,hx,hz,pad,permit))return [x,z]
    if(maxRange===0)return null
    // A stable search sequence. Layouts never jump between visits.
    for(let k=1;k<=ceil(maxRange*3.1);k++){
      const n=ceil(6.5*k),r=min(maxRange,k*.323)
      for(let i=0;i<n;i++){
        const a=2*PI*i/n+k*.913
        const X=x+cos(a)*r,Z=z+sin(a)*r
        if(valid(X,Z,hx,hz,pad,permit))return [X,Z]
      }
    }
    return null
  }
  return {valid,claim,pick,doors}
}
const body27={
  steamer27:[0,0,1.714,1.034,.921,0],
  kettle27:[0,0,1.34,.749,.883,0],
  millstone27:[0,.063,1.095,1.145,1.173,0],
  barrow27:[0,-.066,1.416,1.478,1.291,.189],
  // Narrow running gear and shafts are below the standing silhouette.
  platform27:[0,-.446,1.467,2.374,1.49,.186],
  jinrickshaw27:[0,-.174,1.276,1.399,1.24,.222],
  roadster27:[0,0,.367,1.694,.902,.168],
  trolley27:[0,0,1.814,2.41,1.046,.149]
}
function traffic27(site){
  const {fabric,area}=site
  const {claim,pick,valid,doors}=reservation27(site)
  const queue=[],objects=[]
  const stats={placed:0,triangles:0,extra:0,missing:[],plans:[]}
  const rand=rng(0x979142^site.place.split('').reduce((h,c)=>(h<<5)-h+c.charCodeAt(0)|0,22))
  const temp=new T.Object3D()
  function addPart(box,kind,mat,col,strength=.78,frame=null,indoor=null,ray=false){
    const mid=box.getCenter(new V()),dims=box.getSize(new V())
    const q={id:-1,world:true,kind,level:0,frame,p:null,box,
      x:mid.x,y:mid.y,z:mid.z,X:mid.x,Y:mid.y,Z:mid.z,w:dims.x,h:dims.y,d:dims.z,W:dims.x,H:dims.y,D:dims.z,
      weight:dims.x*dims.y*dims.z,health:1,material:mat,color:col,strength,broken:false,records:[],ward27:true}
    if(indoor){
      const {p,level}=indoor
      Object.assign(q,{p,level,world:false,x:p.u(q.X,q.Z),z:p.v(q.X,q.Z),w:p.c?q.W:q.D,d:p.c?q.D:q.W})
      p.parts.push(q);if(kind==='furniture')p.furniture.push(q)
    }
    box.part19=q;box.strike=mat==='steel'?'metal':mat==='slate'?'masonry':'timber'
    area.boxes.push(box)
    if(!ray)area.solids.push(box)
    else box.rayOnly=true
    queue.push(q)
    return q
  }
  const rect=(x,y,z,w,h,d)=>new T.Box3(new V(x-w/2,y,z-d/2),new V(x+w/2,y+h,z+d/2))
  function put(key,X,Z,yaw=0,scale=1,maxRange=2.67,Y=undefined,reserved=false){
    const k=key+'27'
    const o=prop19(k),s=sin(yaw),c=cos(yaw)
    const W=(abs(c)*o.w+abs(s)*o.d)*scale,D=(abs(s)*o.w+abs(c)*o.d)*scale
    const spot=pick(X,Z,W*.5,D*.5,maxRange,reserved)
    if(!spot){stats.missing.push(key);return}
    const [x,z]=spot
    const y=Y??site.y27(x,z)
    const u=o.u*scale,v=o.v*scale
    const U=x-u*c-v*s,B=z+u*s-v*c
    temp.position.set(U,y-o.low*scale,B)
    temp.rotation.set(0,yaw,0);temp.scale.setScalar(scale);temp.updateMatrix()
    const [a,b,w,d,h,low]=body27[k]||[o.u,o.v,o.w*.962,o.d*.963,max(.05,o.h-o.low),0]
    const hull=rect(U+(a*c+b*s)*scale,y+low*scale,B+(b*c-a*s)*scale,(abs(w*c)+abs(d*s))*scale,(h-low)*scale,(abs(w*s)+abs(d*c))*scale)
    const iron=k==='trolley27'||k==='roadster27'||k==='lathe27'||k==='generator27'||k==='motors27'||k==='piston27'
    const q=addPart(hull,'furniture',iron?'steel':'oak',iron?0x575443:0x765238,iron?1.09:.86)
    q.model=k
    const tint=new T.Color().setRGB(.797+.204*rand(),.739+.202*rand(),.73+.251*rand())
    const rec=fabric.add(o.g,o.mat,temp.matrix,tint,q)
    const def={x,z,y,yaw,scale,w:W,d:D,key,o,q,rec}
    claim.push([x,z,W*.5,D*.5])
    objects.push(def)
    stats.placed++;stats.triangles+=o.g.index.count/3
    stats.plans.push([key,+x.toFixed(2),+z.toFixed(2)])
    return def
  }
  function commit(){for(const q of queue){q.id=site.parts.length;site.parts.push(q)}}
  return {site,objects,queue,rect,addPart,put,pick,valid,claim,doors,commit,rand,stats}
}
export function quarter27(site){
  const ctx=site.extra27=traffic27(site)
  const list=[...(hauls27[site.place]||[]),...(trades27[site.place]||[])]
  for(const opts of list)ctx.put(...opts)
  site.breeze27={value:0}
  rooms27(ctx)
  tram27(ctx)
  annex27(ctx)
  dressFronts27(ctx)
  additions28(site)
  margins27(ctx)
}
const trades27={
  jiangqiao:[['barrow',-12.47,7.57,-2.89,.92]],
  bridge:[['steamer',-11.527,5.64,-.077],['wreck',3.682,-18.024,1.4]],
  luodian:[['steamer',-3.851,2.277,.327],['kettle',4.56,1.375,-1.72],['paddy',-11.72,-4.238,-.838],['millstone',11.739,-.511,-1.1],['paddy',-3.78,-17.657,.314]],
  ruins:[['wreck',-3.711,5.929,-.279],['wreck',4.826,-5.043,1.35,.874],['paddy',-11.3,-3.311,-.675]],
  fields:[['winnow',4.275,1.204,-.763],['paddy',3.093,.242,.612,.89],['millstone',-12.453,-16.847,.118],['barrow',-4.557,6.477,1.53,.922],['paddy',-11.49,-12.5,1.361,.8]],
  canal:[['paddy',-3.729,-10.11,.709],['kettle',-11.518,9.478,.409]],
  kiln17:[['barrow',12,3.891,1.619],['wreck',11.59,-10.025,.398]],
  taierzhuang:[['wreck',-4.797,-1.742,.296],['kettle',-11.624,-9.479,.165],['paddy',13.217,-16.743,-1.26]],
  lane17:[['wreck',4.378,6.7,-.275],['millstone',-12.261,-9.571,.483]],
  lock17:[['paddy',-12.348,7.783,1.61],['barrow',11.47,-9.538,.769]],
  whRail18:[['kettle',12.381,1.148,-1.519]],
  whBank18:[['paddy',-11.709,-17.33,.141],['barrow',-4.973,-.381,.243]],
  whRoad18:[['barrow',4.391,.511,-.38],['paddy',-12.284,6.947,.04],['wreck',4.707,-9.57,.048]],
  wuhan18:[['barrow',-5.068,6.41,.049],['wreck',-12.053,2.251,.18]],
  railVillage18:[['millstone',-4.727,1.164,-.687],['paddy',-6.088,.778,.457,.811],['winnow',-12.25,-6.026,1.38],['barrow',4.28,-10.237,-2.917]],
  railCut18:[['barrow',-4.81,6.263,-1.53,.884]],
  white22:[['kettle',-3.961,6.33,.073],['steamer',4.075,-10.788,-.165],['paddy',-11.578,-8.03,1.224]],
  wall22:[['wreck',3.812,6.342,-.123],['barrow',-4.11,-10.43,.34]],
  clinic22:[['kettle',4.008,6.041,-1.138],['paddy',-12.51,-.531,1.871,.956]],
  hill24:[['millstone',4.536,-2.311,-.92],['wreck',-12,-10.523,.237]],
  riverbank24:[['barrow',4.267,1.543,1.781],['paddy',-11.917,-11.534,.127]],
  field24:[['winnow',-4.031,.643,-1.45],['paddy',-13.189,5.778,.183]],
  infirmary24:[['kettle',-11.739,4.517,1.731]],
  yard22:[['millstone',-4.141,.312,.76],['winnow',-12.166,-16.483,.11],['paddy',12.31,3.34,.14]],
  railway22:[['barrow',11.77,5.378,-1.497,.946]],
  coast22:[['paddy',-12.016,6.424,.238]],
  huai18:[['barrow',4.155,.514,.292],['barrow',-4.929,-10.187,-2.981,.947],['paddy',-5.844,6.584,-.382],['paddy',-11.186,-.391,-.196],['winnow',-13.078,-.047,.012]],
  huaiVillage18:[['barrow',4.023,6.247,-1.518,.935],['millstone',12.342,-1.431,-1.358],['paddy',4.361,-9.712,-.052],['kettle',-3.916,2.067,-1.48]],
  huaiField18:[['barrow',-4.207,1.842,1.589],['barrow',-4.66,-10.364,.151],['winnow',-12.27,6.41,.251],['paddy',5.116,6.027,-.111]],
  west22:[['wreck',3.679,1.453,.153]],
  hai22:[['wreck',-11.38,6.017,.25]],
  handover22:[['steamer',5.387,-10.474,-.391],['kettle',-12.147,-1.684,1.536]],
  north17:[['barrow',4.618,-.126,.36,.896],['paddy',-4.1,-9.112,.13]],
  dujiang:[['wreck',4.231,-1.724,.113]],
  inland17:[['millstone',-3.741,-.212,1.197],['paddy',4.51,6.137,-.107],['winnow',-12.411,-11.084,.124]]
}
const hauls27={
  jiangqiao:[['trolley',2.2876,-16.4,-Math.atan(.134),1,0,.216,true],['casks',-3.56,5.99,.41],['portage',-4.6,5.91,-.37,.93],['portage',11.82,4.448,-.37,.892,1.84,undefined,true],['casks',-13.15,4.6,.73]],
  bridge:[['jinrickshaw',-4.48,9.18,2.892,1,.7,undefined,true],['roadster',-2.61,6.434,.633],['portage',4.18,6.65,-.07],['casks',-12.3,-9.72,.77],['roadster',12.2,10.64,1.561],['jinrickshaw',4.071,-9.148,.066]],
  luodian:[['roadster',-5.17,5.93,1.266],['casks',13.6,.443,.192],['portage',-12,-8.5,.072]],
  fields:[['casks',-3.41,1.21,-.034,.87],['roadster',12.16,7.6,-1.234]],
  canal:[['platform',-4.173,10.65,-2.924,.944,.67,undefined,true],['portage',3.23,-9,-.312],['casks',-5.52,-7.91,.427],['casks',11.35,11.16,.225]],
  ruins:[['portage',-4.742,1.225,.48,.97],['roadster',12.19,-10.31,.306]],
  kiln17:[['casks',5.2,6.7,.212],['platform',-3.978,-.26,-.064],['casks',-11.92,-10.81,.923]],
  taierzhuang:[['roadster',12,-3.8,.48],['portage',4.96,-11.67,-1.16],['casks',12.2,7.25,.152]],
  lane17:[['casks',-5.243,6.192,.057],['portage',12,-8.403,.094]],
  lock17:[['platform',-4.41,9.93,2.746,1,1,undefined,true],['casks',-12.07,12.097,.177],['portage',4.56,-9.66,-.112],['portage',5.73,-11.3,1.72]],
  whRail18:[['platform',-4.192,6.02,-1.579],['portage',4.97,1.591,-.112],['portage',5.507,-.241,.122],['platform',5.415,-11.1,3.06],['casks',-4.125,-10.921,-.119],['casks',4.963,-17.412,.68],['platform',11.434,4.963,-.198,.95]],
  whBank18:[['platform',-4.41,6.218,1.695],['platform',4.14,-1.07,-2.831,.95],['portage',3.034,6.182,.27],['casks',4.627,6.037,.068],['portage',10.853,-10.84,-.084],['casks',12.429,-10.748,.19],['casks',-4.052,-11.176,.59],['casks',-4.61,-9.289,-.303],['portage',-10.39,-17.88,1.67]],
  whRoad18:[['roadster',-3.559,6.2,-1.069],['portage',-4.56,6.415,.09],['casks',13.28,-2.753,.09],['platform',11.712,-16.863,-3.078]],
  wuhan18:[['portage',11.928,8.644,-.109],['casks',-4.151,-9.44,.111]],
  rail18:[['trolley',-12,2.16,0,1,0,.14,true],['platform',-4.475,6.158,-1.537],['casks',4.22,-9.276,.592],['portage',5.262,-10.293,.83],['roadster',-4.084,-17.731,.458]],
  railVillage18:[['roadster',4.166,6.126,1.298],['casks',12.229,-9.949,.608]],
  railCut18:[['casks',-3.742,1.67,.125],['portage',12,-10.87,-.3]],
  railFort18:[['casks',11.444,6.153,.289]],
  white22:[['jinrickshaw',-4.296,-.729,-.27],['roadster',4.46,6.044,-1.58],['casks',-12.82,8.82,-.234]],
  wall22:[['portage',11.285,-10.238,-.14],['roadster',-5.164,-2.16,.05]],
  clinic22:[['portage',-4.49,6.07,.08],['roadster',-3.913,-10.3,.199],['casks',3.211,-1.55,.04]],
  riverbank24:[['platform',-4.952,-.53,-.119],['portage',3.86,6.23,-.179],['casks',-5.67,6.517,.373],['casks',3.774,-10.836,.111],['portage',4.913,-12.183,-.192],['casks',-4.466,-17.05,-.106]],
  hill24:[['casks',-4.622,1.453,-.337]],
  infirmary24:[['casks',-11.441,-9.86,.347],['portage',4.137,-1.042,.04]],
  field24:[['portage',-4.157,6.282,.289],['portage',12,-10.24,1.601],['casks',12.34,6.73,.627]],
  yard22:[['casks',-5.177,5.91,.172],['roadster',12.279,7.114,-1.37]],
  railway22:[['platform',-4.28,6.09,1.531],['casks',-11.652,6.473,.184],['portage',-4.62,-.79,.128]],
  coast22:[['casks',-4.594,5.941,-.05],['casks',12.11,5.847,.063]],
  huai18:[['portage',-4.187,6.079,-.085],['roadster',12.654,5.798,-1.35],['casks',-11.806,-10.421,.021]],
  huaiField18:[['casks',-10.5,-1.24,.122]],
  huaiVillage18:[['roadster',-4.838,6.398,-1.47],['portage',-4.451,-11.044,.121]],
  west22:[['roadster',-4.223,5.987,1.623],['casks',4.748,-1.961,.881],['platform',-4.126,-10.451,-.115]],
  hai22:[['jinrickshaw',-4.34,1.143,.12],['platform',4.557,-10.339,.113],['casks',5.582,-10.068,.182],['roadster',4.837,6.313,1.761]],
  handover22:[['roadster',4.31,6.376,1.43],['roadster',4.552,5.409,1.48],['jinrickshaw',-4.441,-.191,.149],['portage',-3.924,6.177,.167],['platform',11.724,-11.684,.151]],
  north17:[['casks',-4.812,6.278,-.231],['portage',5.184,6.136,.149],['casks',4.748,-10.095,.368]],
  dujiang:[['casks',-12.093,-9.18,.474],['portage',-12.171,6.587,-.483]],
  inland17:[['roadster',11.709,-2.11,.13],['casks',-4.588,6.1,.283]]
}
