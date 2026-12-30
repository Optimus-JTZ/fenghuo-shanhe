import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {fishery28} from './roadstead28.js'
import {apron28} from './apron28.js'
import {scans} from './props.js'
const {min,max,cos,sin,PI,hypot,abs,ceil,floor}=Math,H=PI*.5
function season(work){
  const {ctx,site,draw,rod,box,rand,stats}=work
  const cut=prop19('rush28')
  const pts=[],cols=[],uv=[],faces=[]
  function ridge(x,z,width,length,n,scale=.72){
    const s=width/n
    const rows=ceil(length/.183),d=length/rows,N=n*4
    const color=new T.Color()
    const base=pts.length/3
    for(let i=0;i<=N;i++)for(let j=0;j<=rows;j++){
      const u=i/N,v=j/rows,border=min(1,4*min(u,v,1-v,1-u))
      const X=x+(u-.5)*width+.091*sin(v*3.924+x*.913+u*5.73),Z=z+length*(v-.5)
      const crest=.5-.5*cos(i*H)
      const y=site.y27(X,Z)+.04*rand()+.149*border*crest-.026
      pts.push(X,y,Z);uv.push(X*.68,Z*.683)
      color.set(0xa57652).multiplyScalar((.69+.62*crest)*(.63+.58*rand()))
      cols.push(color.r,color.g,color.b)
      if(i===N||j===rows)continue
      const a=base+i*(rows+1)+j,b=a+rows+1
      faces.push(a,a+1,b,b,a+1,b+1)
    }
    const corners=ceil(n/2)
    for(let i=0;i<corners;i++)for(let j=.5;j*scale<length;j++){
      if(rand()<.153)continue
      const X=x+width*((i+.5)/corners-.5)+.073*sin(i+j),Z=z+j*scale-.5*length
      const h=.557+.417*rand()
      draw(null,cut.g,cut.mat,X,site.y27(X,Z)+.022,Z,s*1.486,h,scale*.886,rand()<.4?0xbbb293:0xffffe2,0,(rand()-.5)*.26)
      stats.plants++
    }
    site.shade27.push([x,z,width*.467,length*.46,.276,46,174,27])
  }
  const straw=prop19('shock28')
  function cluster(x,z,s){
    const angle=rand()*Math.PI
    draw(null,straw.g,straw.mat,x,site.y27(x,z)-.002,z,s,s*(.8+.343*rand()),s,0xc6bc95,0,angle)
    stats.plants++
  }
  const bank=site.place==='coast22',village=site.place==='yard22'
  if(!bank){
    ridge(-4.95,22.779,5.167,2.466,7)
    ridge(-16.844,16.676,1.674,6.625,3,.853)
    if(village)ridge(5.813,22.701,4.161,2.584,7)
    else ridge(-12.592,22.831,4.714,2.181,6)
    for(const s of [-1,1])for(let k=0;k<3;k++){
      const x=s*(7.661+5.58*k),z=26.047+1.752*rand()
      cluster(x,z,.954+.615*rand())
    }
    if(village){
      ridge(12.031,-13.641,4.129,3.967,7,.862)
      ridge(4.619,-23.57,3.506,1.291,5)
    }
  }else{
    ridge(14.301,22.855,5.341,2.391,6)
    cluster(15.531,25.813,1.16)
  }
  for(let s of [-1,1]){
    ridge(28.961*s,3.114,3.223,8.926,4,1.167)
    for(let j=0;j<4;j++){
      const x=s*(20.421+rand()*6.311),z=5.327+j*5.873
      if(!bank||j===2)cluster(x,z,1.022+rand()*.373)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,vertexColors:true,roughness:.986,normalMap:scans.rubble_nor_gl,normalScale:new T.Vector2(.311,.27)})
  m.color.multiplyScalar(2.327)
  const mesh=new T.Mesh(g,m)
  mesh.name='菜畦与秋收垄沟';mesh.castShadow=mesh.receiveShadow=true
  site.root.add(mesh)
}
export function harvest28(ctx){
  const {site}=ctx
  if(!['yard22','coast22','railway22'].includes(site.place))return
  const work=apron28(ctx)
  const {place,bank,draw,rod,box,rand,stats}=work
  const village=site.place==='yard22',rail=site.place==='railway22'
  const hedge=(x,z,a=0,scale=1)=>place('wattle28',x,z,a,scale,{pad:.032,force:.533,rad:.22,tint:rand()<.45?0xc5af81:0xffdeb3})
  const rick=(x,z,a=0,s=1)=>place('shock28',x,z,a,s,{force:.457,m:'linen',rad:1.076})
  const jar=(x,z,a=0,s=1)=>place('pickles28',x,z,a,s,{m:'slate',force:.857})
  if(village){
    bank(14.818,-.43,true,5.682,1.076)
    bank(9.907,-1.803,true,2.572,.849)
    bank(12.474,10.973,false,4.168,.929)
    bank(4.899,-19.996,false,3.83,.812)
    bank(-4.367,-7.136,false,3.686,1.032)
    bank(-5.153,13.497,false,3.41,.912)
    bank(16.598,19.361,true,7.47,1.164)
    bank(-4.366,23.924,false,5.947,1.092)
    bank(-14.136,23.985,false,6.57,.882)
    bank(15.037,23.903,false,3.414,1.136)
    const loft=place('corncrib28',12.292,-.332,-H,1,{rad:.75,force:1.481})
    if(loft){
      const c=loft.q
      c.shade27=[loft.x,loft.z,1.367,1.497,.744,94,121,51]
    }
    place('corncrib28',-12.434,22.215,PI,.813,{rad:.725})
    for(const x of [10.424,12.927])hedge(x,-11.793,.017)
    hedge(14.693,-14.066,H,.883)
    hedge(9.486,-14.028,H,.931)
    hedge(-17.666,16.976,H)
    hedge(-17.682,19.428,H)
    hedge(-17.662,14.519,H)
    hedge(4.481,23.928,0)
    hedge(6.942,23.927,0)
    rick(-4.891,-18.613,1.668,1.102)
    rick(-13.417,-18.814,.05,1.114)
    rick(5.374,1.941,.319,.731)
    rick(13.376,12.688,.051,.947)
    rick(-6.032,-27.163,.013,.944)
    rick(-16.413,22.041,.779,1.06)
    place('fuel28',-10.391,-1.961,0,.844)
    place('rakes28',-6.127,21.198,PI,.758)
    place('reelcart28',11.954,13.85,-2.94,1)
    jar(5.994,13.835,PI,.89)
    jar(-7.704,21.176,-.143,.823)
    jar(12.82,21.232,.044,.961)
  }else if(rail){
    bank(-12.098,2.065,false,5.603,.992,true)
    bank(13.252,8.414,false,3.571,.874,true)
    bank(15.141,-16.426,true,4.752,.932,true)
    bank(-2.16,17.499,true,4.637,1.009)
    bank(-5.186,23.998,false,5.417,1.17)
    bank(16.199,18.661,true,6.432,.911,true)
    hedge(-17.617,16.878,H)
    hedge(-17.618,19.355,H)
    hedge(-13.794,23.963,.05)
    hedge(-11.29,23.899,-.013)
    place('fuel28',-12.694,14.078,0,.972)
    place('reelcart28',-10.318,3.417,.096,1)
    place('railbox28',-12.401,4.216,.091,1)
    place('railbox28',14.118,9.481,-.087,.854)
    place('sleeper27',9.979,22.976,-.011,1)
    place('sleeper27',13.021,23.032,-.081,.938)
    place('reelcart28',-4.835,-12.951,.681,.927)
    jar(-5.687,21.793,-.197,.922)
    rick(-12.34,21.976,-.029,1.041)
    rick(13.711,-10.137,-1.743,.917)
    rick(-4.042,-18.93,0,.839)
  }else{
    fishery28(work)
    bank(16.369,17.605,true,5.195,1.021)
    bank(12.563,11.426,false,3.413,.841)
    bank(-4.374,-2.143,false,3.441,.723)
    bank(3.981,-11.919,false,4.022,.874)
    hedge(14.463,23.997,.096)
    hedge(12.018,23.96,-.046)
    hedge(16.692,22.681,H)
    place('reelcart28',5.631,13.764,-2.81,.98)
    place('fuel28',11.59,13.933,PI,.939)
    place('fishrack27',6.939,21.481,-.014,.921)
    place('marline27',5.517,22.177,0,1)
    jar(12.774,21.27,.112,.858)
  }
  season(work)
}
