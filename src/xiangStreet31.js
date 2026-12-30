import * as T from '../vendor/three.module.js'
import {apron28} from './apron28.js'
import {cutStone29,masonry29} from './mason29.js'
import {id29} from './railcar29.js'
import {xiangYard31} from './xiangYard31.js'
import {xiangOutfit31} from './xiangOutfit31.js'
const {abs,ceil,sin,PI}=Math,H=PI*.5
const timber=0x795134,tar=0x53331d,rope=0xbe9e65,steel=0x6c5943,slate=0x756c60
let bell,cover
function stock(w,key,x,z,W,D,h,m='oak',life=.933,bottom=null,mode='furniture',ray=false){
 const {ctx,stats,site}=w
 const y=bottom??site.y27(x,z)-.016
 const q=ctx.addPart(ctx.rect(x,y,z,W,h,D),mode,m,m==='slate'?slate:timber,life,null,null,ray)
 q.model=key;q.xiang31=true;q.open28=true
 stats.pieces.push(q)
 if(!ray)ctx.claim.push([x,z,W*.5,D*.5])
 return q
}
function curve(w,q,a,b,r,sag,m='jute',color=rope){
 let prev=a
 for(let j=1;j<=12;j++){
   const t=j/12
   const next=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-sag*(4*t*(1-t)),a[2]+t*(b[2]-a[2])]
   w.rod(q,prev,next,r,m,color);prev=next
 }
}
// A school bell on a replacement timber frame. Its yoke is tied into both
// posts; destroying either support also releases the bell and signal rope.
function relay(w,x,z,span,text,num){
 const {draw,box,rod,site}=w
 if(!bell){
   const curve=[[.171,-.121],[.174,-.101],[.155,-.091],[.139,-.071],[.118,.026],[.106,.077],[.088,.107],[.059,.13],[.031,.138],[.031,.177],[.012,.177],[.009,.117],[.048,.106],[.086,.064],[.105,-.027],[.124,-.102],[.142,-.118],[.171,-.121]]
   bell=new T.LatheGeometry(curve.map(([x,y])=>new T.Vector2(x,y)),32)
   bell.name='城南 · 學校銅鈴'
 }
 const top=stock(w,'bellBeam31',x,z,span+.224,.197,.191,'oak',1.118,3.066,'item',true)
 const colour=0x8b3426
 box(top,'oak',x,3.161,z,span+.224,.191,.199,tar)
 box(top,'oak',x,3.338,z,span+.488,.171,.313,timber)
 for(const s of [-1,1]){
   const X=x+span*.5*s
   const p=stock(w,'bellPost31',X,z,.291,.304,3.026,'oak',1.201)
   const y=p.box.min.y
   p.carries27=[top]
   draw(p,'tube','oak',X,y+1.524,z,.103,3.109,.115,timber)
   box(p,'slate',X,y+.216,z,.296,.42,.309,0xb5a382)
   for(const h of [.473,1.114,2.58,2.867])draw(p,'tube','zinc',X,h,z,.127,.054,.131,steel)
   for(const a of [-1,1])rod(top,[X,2.449,z+a*.061],[X-s*.678,3.071,z+a*.061],.079,'oak',timber,true)
   for(let j=0;j<7;j++)draw(p,'tube','jute',X,2.89+.027*j,z,.134,.028,.137,rope)
   if(s>0){
     const U=X-.478
     draw(top,bell,'zinc',U,2.716,z,1.169,1.169,1.169,0xce943f)
     draw(top,'rim','zinc',U,2.937,z,.072,.103,.062,0xcd945f)
     draw(top,'round','steel',U,2.566,z,.039,.047,.039,0x68563f)
     for(const y of [2.621,2.694])draw(top,'rim','zinc',U,y,z,y>2.63?.145:.178,y>2.63?.145:.178,.043,0xe1bb76,H)
     curve(w,top,[U,2.573,z],[X-.189,1.149,z+.063],.012,.103)
     for(let j=0;j<4;j++)draw(top,'rim','jute',X-.185+j*.008,1.083,z+.063,.058,.109,.079,rope)
   }else{
     for(let j=0;j<6;j++)draw(p,'tube','linen',X,1.41+.069*j,z,.116,.074,.117,j===3?colour:0xe4d8bc)
   }
 }
 for(const s of [-1,1]){
   const Z=z+.128*s
   box(top,'oak',x,2.949,Z,1.678,.614,.082,tar)
   draw(top,'plane',id29(text,num),x,2.949,Z+s*.046,1.583,.546,1,0xfff3d9,0,s<0?PI:0)
 }
 ;(site.bells31??=[]).push(top)
}
// Curved wet oiled canvas. Shallow scallops between the sewn ribs,
// an irregular sodden hem and a stitched ridge read from both sides.
function awning(){
 if(cover)return cover
 const a=[],uv=[],ids=[],n=32,m=28
 const offset=(u,v)=>.527-.817*abs(u)-.189*sin((.5+v)*PI*4)**2*(.38+1.091*abs(u))-.139*sin(abs(u)*2*PI)
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n-.5,v=j/m-.5,y=offset(u,v)
   a.push(u,y,v);uv.push(u*3+.071,v*3+.083)
   if(i&&j){
     const b=j*(n+1)+i
     ids.push(b-1,b,b-n-2,b,b-n-1,b-n-2)
   }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(ids);geometry.computeVertexNormals()
 geometry.name='救護 · 浸油布雨棚'
 // Share the skin and a small set of rejection boxes across all bays.
 const vertices=a.reduce((v,num,i)=>{if(i%3===0)v.push(new T.Vector3().fromArray(a,i));return v},[])
 const patches=[]
 for(let j=0;j<m;j+=4)for(let i=0;i<n;i+=4){
   const bound=new T.Box3(),faces=[]
   for(let b=j;b<j+4;b++)for(let a=i;a<i+4;a++)for(let f=0;f<6;f++){
     const v=vertices[ids[(b*n+a)*6+f]]
     bound.expandByPoint(v);faces.push(v)
   }
   patches.push({bound,faces})
 }
 geometry.computeBoundingBox()
 cover={geometry,offset,patches};return cover
}
// Test projectiles against the same sloping fabric as the render mesh.
// A round above a low corner should pass under the higher ridge.
function clothTrace(w,part,x,y,z,W,D){
 const {geometry,offset,patches}=awning()
 const scale=new T.Vector3(W,1,D),origin=new T.Vector3(x,y,z)
 const local=new T.Ray(),hit=new T.Vector3()
 const {min,max}=geometry.boundingBox
 part.box.min.y=y+min.y-.001
 part.box.max.y=y+max.y+.001
 part.box.surfaceTrace=(ray,point)=>{
   local.origin.copy(ray.origin).sub(origin).divide(scale)
   local.direction.copy(ray.direction).divide(scale).normalize()
   let best=Infinity
   for(const p of patches){
     if(!local.intersectsBox(p.bound))continue
     const v=p.faces
     for(let i=0;i<v.length;i+=3){
        if(!local.intersectTriangle(v[i],v[i+1],v[i+2],false,hit))continue
        const t=local.origin.distanceToSquared(hit)
        if(t<best){point.copy(hit).multiply(scale).add(origin);best=t}
     }
   }
   return best<Infinity
 }
 const shield=w.site.shield23
 if(!shield)return
 // Register sloping sections with the wet-weather height map. Each
 // section closes or opens as one with its actual structural span.
 for(let i=0;i<10;i++){
   const u=i/10-.5,peak=u<0?u+.1:u
   shield.tiles.push({part,range:[x+W*u,x+W*(u+.1),z-D*.5,z+D*.5,y+offset(peak,0)]})
 }
}
const canvas=new WeakMap()
function shelter(w,x,z,width,length,fabric,serial=''){
 const {ctx,site,box,draw,rod}=w
 const h=2.723,W=width+.308,D=length+.257
 const head=stock(w,'awning31',x,z,W,D,.189,'linen',.553,h-.024,'item',true)
 const {geometry,offset}=awning()
 const source=site.fabric.m.linen
 if(!canvas.has(source)){
   const mat=source.clone()
   mat.name='桐油布 · 表裡'
   mat.side=T.DoubleSide;mat.roughness=.701
   canvas.set(source,mat)
 }
 const cloth=canvas.get(source)
 draw(head,geometry,cloth,x,h,z,W,1,D,fabric)
 head.shade27=[x,z,W*.5,D*.5,.824,77,32,22]
 clothTrace(w,head,x,h,z,W,D)
 ctx.works.push({x,z,hx:W*.5,hz:D*.5,kind:'fly31',canopy:head})
 const legs=[],support={base:head,legs}
 for(let side of [-1,1]){
   const X=x+width*.5*side
   box(head,'oak',X,h-.057,z,.079,.109,D,tar)
   for(const a of [-1,1]){
     const Z=z+a*(length*.5-.167)
     const post=stock(w,'bamboo31',X,Z,.172,.179,h-.144,'oak',.671)
     post.pierLoad27=support;legs.push(post)
     draw(post,'tube','oak',X,1.325,Z,.061,2.732,.067,0x9d8350)
     for(let i=0;i<9;i++)draw(post,'tube','oak',X,.149+.291*i,Z,.071,.024,.069,0x6d5d36)
     for(let i=0;i<5;i++)draw(post,'tube','jute',X,2.417+.035*i,Z,.083,.032,.079,rope)
     rod(head,[X,2.136,Z],[X-side*.567,2.859,Z],.049,'oak',timber)
     box(head,'oak',X,2.643,Z,.092,.432,.091,tar)
   }
 }
 for(let j=0;j<=4;j++){
    const v=j/4-.5,Z=z+v*D
    for(let s of [-1,1]){
      rod(head,[x,h+.487,Z],[x+s*W*.248,h+.144,Z],.022,'oak',timber)
      rod(head,[x+s*W*.248,h+.144,Z],[x+s*W*.497,h+.102,Z],.021,'oak',timber)
      draw(head,'rim','steel',x+s*W*.486,h+.058,Z,.031,.041,.032,steel)
    }
 }
 for(const u of [-.499,0,.499]){
   let prev=null
   for(let i=0;i<=28;i++){
     const v=i/28-.5
     const pos=[x+u*W,h+offset(u,v),z+v*D]
     if(prev)rod(head,prev,pos,.017,'jute',rope)
     prev=pos
   }
 }
 if(serial){
   box(head,'oak',x,h-.068,z+D*.5,1.372,.513,.063,tar)
   draw(head,'plane',id29(serial,'值　夜'),x,h-.068,z+D*.5+.034,1.302,.448,1,0xf9efde)
 }
 head.loss27=legs
 ctx.claim.push([x,z,W*.5,D*.5])
 ;(site.covers31??=[]).push(head)
}
// A wall is cut into independent bays. Shorter bays are the visible
// collapsed ends. Their chipped masonry lies outside the walking surface.
function parapet(w,x,z,len,height,sideways=false){
 const {box,draw,site,rand,stats}=w
 const n=ceil(len/1.162),pitch=len/n
 const stone=masonry29(),cap=cutStone29(),d=.388
 const at=(u,y,v=0)=>sideways?[x+v,y,z+u]:[x+u,y,z+v]
 const size=(a,b,c)=>sideways?[c,b,a]:[a,b,c]
 for(let j=0;j<n;j++){
   const u=(j+.5)*pitch-len*.5
   const [X,,Z]=at(u,0),y=site.y27(X,Z)-.029
   const h=height*(j===n-1?.653:j===0?.863:1)
   const q=stock(w,'brokenWall31',X,Z,sideways?d:pitch-.003,sideways?pitch-.003:d,h,'slate',1.153,y,'revetment')
   q.bank28=true;stats.low++
   box(q,stone,X,y+h*.481,Z,...size(pitch-.003,h*.962,d),0xada595)
   for(const side of [-1,1])for(let v=0;v<2;v++){
     const count=v?4:3,L=pitch/count
     for(let i=0;i<count;i++){
       const a=u+L*(i+.5-count*.5)
       box(q,cap,...at(a,y+.11+.151*v,side*(.5*d+.011)),...size(L-.012,.135,.086),v?0x8f8275:0xa39b8a)
     }
   }
   for(let k=0;k<4;k++){
     const offset=(k-1.5)*pitch*.25
     const H=y+h-.019-.074*rand()
     box(q,'brick',...at(u+offset,H),...size(.25*pitch-.012,.118,d+.048),
       rand()<.45?0x918271:0x8d7561,.057*rand(),.034*rand())
   }
   if(j===0||j===n-1)for(let i=0;i<10;i++){
     const a=u+(rand()-.5)*pitch,v=(rand()-.5)*1.389,s=.038+rand()*.084
     const [A,,B]=at(a,0,v)
     draw(null,'chip','dust',A,site.y27(A,B)+s*.276,B,1.62*s,.697*s,s,0x857463,.203*rand(),PI*rand())
   }
 }
}
function cross(w,x,z,width,depth,palette){
 const {box,rand}=w
 const rock=cutStone29()
 const a=ceil(width/.871),b=ceil(depth/.63)
 for(let i=0;i<a;i++)for(let j=0;j<b;j++){
   const X=x+width*((i+.5)/a-.5),Z=z+depth*((j+.5)/b-.5)
   const y=.009+.005*rand()
   box(null,rock,X,y-.041,Z,width/a-.014,.083,depth/b-.011,palette[~~(rand()*palette.length)])
 }
}
function ramparts(w){
 parapet(w,4.072,-22.958,4.262,1.137)
 parapet(w,12.194,-26.188,4.383,1.021)
 parapet(w,-4.299,-2.798,3.353,.881,true)
 parapet(w,17.122,-13.069,3.565,1.047,true)
 relay(w,0,3.326,4.612,'城南接應','抬　架')
 shelter(w,.634,15.667,4.31,3.526,0x72634d,'接應')
 cross(w,0,3.291,3.741,2.753,[0x766c60,0x6d675b,0x5e574c])
}
function wellStreet(w){
 const {draw,rod,box}=w
 parapet(w,12.056,-16.593,4.726,.956)
 parapet(w,-12.103,-26.225,4.751,.883)
 parapet(w,17.348,3.179,3.845,.857,true)
 const x=-4.121,z=-9.264
 const top=shelter(w,x,z,3.934,3.744,0x806047,'白沙井')
 cross(w,x,z,4.372,4.118,[0x847f74,0x7b7365,0x625e54])
 for(const s of [-1,1]){
   const X=x+s*.635
   for(const side of [-1,1]){
     const Z=z+side*.629
     draw(top,'rim','zinc',X,2.512,Z,.124,.124,.122,0x977d50,0,H)
     draw(top,'tube','oak',X,2.512,Z,.092,.063,.091,timber,0,0,H)
     rod(top,[X,2.691,Z],[X,2.481,Z],.022,'steel',steel)
     rod(top,[X,2.557,Z-.112],[X,.172,Z-.112],.012,'jute',rope)
     curve(w,top,[X,2.536,Z+.117],[X+.523*s,1.143,Z+.314*side],.011,.116)
   }
 }
 relay(w,0,-13.115,4.286,'白沙街','抬架往東')
}
function ward(w){
 parapet(w,-12.128,-30.143,4.417,1.022)
 parapet(w,12.164,-27.42,4.53,1.066)
 parapet(w,17.184,-5.2,3.705,.885,true)
 // Keep the old numbered stretchers in place. Each of the eight bays
 // above them is independently wired into both the rain and light maps.
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const z=-14.164-3.233*i
   shelter(w,4.281*s,z,3.454,3.014,i%2?0x787056:0x95886d,i?'':s<0?'西廊候送':'東廊收治')
 }
 relay(w,0,.667,4.431,'學堂救護','先　登　記')
 cross(w,0,.698,3.472,4.432,[0xb4a998,0x9c9183,0x8a8679])
}
export function xiangStreet31(ctx){
 const w=apron28(ctx)
 Object.assign(w,{stock:(...args)=>stock(w,...args),shelter:(...args)=>shelter(w,...args)})
 if(w.site.place==='wall22')ramparts(w)
 else if(w.site.place==='white22')wellStreet(w)
 else ward(w)
 xiangOutfit31(w)
 xiangYard31(w)
 for(const b of w.stats.pieces)if(b.box.min.y<1.62){
   if(b.kind==='revetment')ctx.works.push({kind:'revetment',x:b.X,z:b.Z,hx:b.W*.5,hz:b.D*.5,q:b})
   else ctx.objects.push({x:b.X,z:b.Z,w:b.W,d:b.D,q:b,key:b.model,rec:b.records[0]})
 }
}
