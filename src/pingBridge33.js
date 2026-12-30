import * as T from '../vendor/three.module.js'
import {cutStone29,masonry29} from './mason29.js'
import {id29} from './railcar29.js'
import {prop19} from './set19.js'
const {abs,sin,cos,PI}=Math,H=PI/2
const red=0x854b33,slate=0x677069,iron=0x78614e,bronze=0xb58043,rail=0x504b44
const start=-31.262,end=-63.41,deck=.142
const line=i=>-31.771-i*2.883
const height=i=>4.722-.223*Math.max(0,abs(i-5)-3)
// The original scene already has girders, rails and a deck. Its walking
// area used to end just before the sign. Never expand the entire river
// rectangle: long steps and path queries use the same limited ribbon.
function crossing(w){
 const {site}=w,{area}=site
 const floor=(x,z)=>z>=end&&z<=start&&abs(x)<=3.141?deck:-Infinity
 const before=area.allowed19,edge=area.bounds[2]
 area.bounds[2]=end
 area.allowed19=(x,z)=>z<edge?floor(x,z)>-Infinity:before(x,z)
 const fixed=(x,y,z,W,h,D,material='metal',walk=false)=>{
   const box=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(W,h,D))
   box.staticRail27=true;box.strike=material;box.hai33=true
   area.boxes.push(box)
   if(walk)area.solids.push(box)
   else box.rayOnly=true
   return box
 }
 site.hai33={surface:floor,near:start,far:end,fixed}
 return fixed
}
function beam(w,a,b,r){
 const {site}=w
 const A=new T.Vector3(...a),B=new T.Vector3(...b)
 const box=site.hai33.fixed((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,
   abs(a[0]-b[0])+2*r,abs(a[1]-b[1])+2*r,abs(a[2]-b[2])+2*r)
 // Grazing shots must be able to pass through the open steelwork.
 const hit=new T.Vector3(),edge=new T.Vector3()
 box.surfaceTrace=(ray,point)=>{
    if(ray.distanceSqToSegment(A,B,hit,edge)>r*r)return false
    point.copy(hit);return true
 }
}
function truss(w){
 const {site,box,draw,rod}=w,{fixed}=site.hai33
 for(const s of [-1,1]){
   const X=3.381*s
   const length=line(0)-line(10)
   const mid=(line(0)+line(10))*.5
   // Align walking clearance with the inner faces of the flanges, not
   // with the centre of the girder behind them. Bullets see open truss.
   const toe=fixed(X-s*.19,.657,mid,.356,1.052,length+.504,'metal',true)
   toe.walkOnly19=true
   fixed(X,.161,mid,.408,.314,length+.527)
   fixed(3.832*s,1.147,mid,.094,.118,length+.17)
   for(let j=0;j<=10;j++){
     const z=line(j),Y=height(j),colour=j%3?slate:iron
     fixed(X,Y*.5,z,.218,Y,.324,'metal',true)
     if(s===1)fixed(0,Y,z,6.94,.217,.306)
     for(let b of [-1,1]){
       const h=b>0?Y-.369:.426
       box(null,'zinc',X-s*.136,h,z,.086,.514,.464,colour)
       for(let k=0;k<3;k++)for(let a of [-1,1]){
         const v=z+a*.169
         draw(null,'tube','steel',X-s*.191,h+.161*(k-1),v,.029,.042,.029,0x947659,0,0,H)
       }
       box(null,'steel',X-s*.123,h,z,.048,.063,.535,rail)
     }
     if(j===0||j===10){
        const pos=X-s*.479
        rod(null,[pos-s*.644,Y-.191,z],[pos+s*.334,Y-.924,z],.061,'zinc',rail,true)
        for(let i=0;i<4;i++){
          const x=X-s*(.289+i*.183)
          draw(null,'tube','zinc',x,Y-.031,z+.167,.033,.056,.034,bronze,H)
        }
     }
     if(!j)continue
     const prev=line(j-1),top=height(j-1)
     beam(w,[X,j%2?.17:Y,z],[X,j%2?top:.17,prev],.107)
     beam(w,[X,Y,z],[X,top,prev],.14)
     beam(w,[X,Y-.066,z],[-X,top-.066,prev],.067)
     // Bridge service pipe. Flanges, faces and nuts are grouped by span.
     const u=X-.248*s
     draw(null,'tube','zinc',u,.617,(prev+z)*.5,.078,2.879,.078,0x775239,H)
     fixed(u,.617,(prev+z)*.5,.157,.157,2.887)
     for(const v of [z+.087,prev-.094]){
        draw(null,'tube','zinc',u,.617,v,.114,.041,.114,iron,H)
        for(let i=0;i<6;i++){
          const a=PI*i/3
          draw(null,'tube','steel',u+.095*cos(a),.617+.095*sin(a),v,.014,.085,.014,0xb29c75,H)
        }
     }
     for(const x of [.776*s,2.642*s]){
       box(null,'zinc',x,.153,z-.011,.223,.023,.312,iron)
       for(let side of [-1,1])draw(null,'tube','steel',x+side*.065,.174,z,.02,.026,.019,bronze)
     }
   }
 }
}
// Eight-spoke pivot with a ring of locking teeth under the middle bay.
// The existing navigation deck stays in its closed position.
function pivot(w){
 const {draw,box,rod}=w,z=line(5)
 draw(null,'tube','slate',0,-1.212,z,4.306,1.057,4.306,0x94826a)
 draw(null,'tube','zinc',0,-.693,z,4.111,.188,4.111,rail)
 draw(null,'tube','steel',0,-.374,z,1.143,.674,1.143,0x83776c)
 draw(null,'rim','zinc',0,-.418,z,4.231,4.231,1.481,iron,H)
 for(let i=0;i<88;i++){
   const a=i*2*PI/88,x=sin(a),v=cos(a)
   box(null,'zinc',4.162*x,-.619,z+4.162*v,.183,.246,.43,i%4?0x856444:0x68584c,0,a)
   if(i%11===0)rod(null,[0,-.318,z],[4.193*x,-.318,z+4.193*v],.25,'steel',rail,true)
 }
}
function capstan(w,x,z){
 const {ctx,draw,box,rod,site,stats}=w
 const q=ctx.addPart(ctx.rect(x,-.029,z,1.63,1.026,1.001),'furniture','steel',rail,1.436)
 q.model='bridgeHandle33';q.ping33=true
 stats.pieces.push(q);ctx.claim.push([x,z,.815,.504])
 box(q,'slate',x,.112,z,1.612,.276,.976,0x8e8271)
 for(const side of [-1,1]){
   const X=x+side*.527
   box(q,'zinc',X,.524,z,.116,.653,.376,iron)
   for(const d of [-1,1]){
      rod(q,[X,.724,z],[X,.257,z+d*.379],.071,'zinc',iron,true)
      draw(q,'tube','zinc',X,.296,z+d*.321,.051,.09,.051,bronze)
   }
   draw(q,'tube','zinc',X,.732,z,.247,.071,.248,iron,0,0,H)
 }
 draw(q,'tube','steel',x,.731,z,.144,1.418,.144,slate,0,0,H)
 for(let i=-11;i<=11;i++)draw(q,'rim','wire',x+i*.041,.731,z,.191,.192,.194,0x9c774b,0,H)
 draw(q,'rim','zinc',x-.719,.715,z,.31,.311,.309,red,0,H)
 for(let i=0;i<8;i++){
   const A=i*PI*.25
   rod(q,[x-.719,.715,z],[x-.719,.715+.298*sin(A),z+.298*cos(A)],.019,'zinc',0x946043)
 }
 box(q,'oak',x,.408,z+.443,.798,.263,.052,rail)
 draw(q,'plane',id29('橋務','值　班'),x,.408,z+.472,.747,.234,1,0xf4d8a2)
 ;(site.ping33??={}).bridge={q,p:null,label:'金湯橋 · 扳輪',standing:new T.Vector3(x,0,z+1.474),eye:new T.Vector3(x,.752,z)}
}
function opposite(w){
 const {site,box,draw,rod,ctx,stats}=w,{fixed}=site.hai33
 const stone=masonry29(),cap=cutStone29()
 // Fill the far landing between the last bridge boards and the dry
 // shore. Curb and pier lengths follow the deck, not the river plane.
 box(null,stone,0,-.937,-62.873,8.591,2.122,3.039,0xa29380)
 for(let i=0;i<10;i++)for(let j=0;j<5;j++)box(null,cap,.842*(i-4.5),.104,-61.748-.55*j,.831,.076,.532,0xa09179)
 for(const s of [-1,1]){
   fixed(s*3.377,.614,-62.018,.392,1.259,3.266,'masonry',true)
   for(let i=0;i<4;i++){
     const X=3.382*s,Z=-60.739-i*.837
     box(null,stone,X,.596,Z,.403,1.153,.829,0x988e7f)
     box(null,cap,X,1.178,Z,.451,.119,.867,0xa79984)
   }
   const X=s*3.483,Z=-60.916
   draw(null,'tube','zinc',X,2.525,Z,.067,2.835,.066,rail)
   draw(null,'conic','zinc',X,3.69,Z,.198,.163,.199,rail)
   draw(null,'round','ceramic',X,3.981,Z,.232,.268,.237,0xf4d6a4)
   draw(null,'conic','zinc',X,4.256,Z,.252,.117,.258,rail)
   for(let j=0;j<7;j++){
     const u=s*(5.028+j*1.86)
     box(null,stone,u,-.749,-59.974,1.854,1.672,1.572,0xaf9e86)
     box(null,cap,u,.196,-59.971,1.837,.273,1.721,0x938369)
     if(j%2)draw(null,'tube','oak',u,.612,-59.96,.094,.786,.097,0x583c2b)
   }
 }
 const x=-1.878,z=-62.193
 const q=ctx.addPart(ctx.rect(x,deck,z,1.242,.807,.701),'furniture','oak',0x795331,.868)
 q.model='bridgeDesk33';q.ping33=true
 const top=deck+.807
 // The ledger and signal lamp sit on a clear level board. A school desk
 // has a sloping top and its own embedded slates, unsuitable here.
 for(let i=-1;i<=1;i++)box(q,'oak',x,top-.032,z+i*.232,1.242,.064,.23,i?0x875939:0x795033)
 for(const s of [-1,1]){
   for(const a of [-1,1]){
     const X=x+.514*s,Z=z+.25*a
     box(q,'oak',X,deck+.372,Z,.074,.744,.074,0x553322)
     box(q,'zinc',X,deck+.063,Z,.078,.107,.078,rail)
     rod(q,[X,deck+.519,Z],[X-s*.238,top-.091,Z],.045,'oak',0x775337,true)
   }
   box(q,'oak',x,top-.151,z+.248*s,1.091,.177,.057,0x5a3823)
   box(q,'oak',x+.514*s,deck+.199,z,.047,.074,.515,0x69462a)
   box(q,'zinc',x+.587*s,top-.035,z,.056,.069,.698,iron)
   for(let j=-1;j<=1;j++)draw(q,'tube','steel',x+.588*s,top+.003,z+j*.224,.014,.008,.014,bronze)
 }
 stats.pieces.push(q)
 const book=prop19('shiftbook29')
 draw(q,book.g,book.mat,x+.032,top-.928*book.low,z+.042,.928,.928,.928,0xffecb5,0,.113)
 const lantern=prop19('oilbox29')
 draw(q,lantern.g,lantern.mat,x-.402,top-.716*lantern.low,z-.099,.716,.716,.716,0xfbd997)
 for(let j=0;j<6;j++)box(q,'paper',x+.389,top+.004+.006*j,z-.107,.237,.005,.284,j%2?0xbbae8a:0xe3d0ab,0,.028*j)
 box(q,'oak',x+.394,top+.063,z-.111,.087,.051,.093,0x903e26)
 draw(q,'tube','oak',x+.395,top+.107,z-.111,.024,.081,.023,0x503826)
 draw(q,'round','zinc',x+.395,top+.157,z-.111,.041,.032,.041,bronze)
 site.ping33.bridgeEnd={q,p:null,label:'金湯橋 · 對岸交接',standing:new T.Vector3(x,0,z+1.291),eye:new T.Vector3(x,.863,z)}
 fixed(0,.676,-63.892,6.682,1.048,.263,'metal',true)
 for(let i=0;i<5;i++){
   const X=(i-2)*1.553
   draw(null,'tube','zinc',X,.751,-63.892,.079,1.216,.078,rail)
   if(i===0)continue
   for(const Y of [.51,1.287])rod(null,[X-1.553,Y,-63.892],[X,Y,-63.892],.038,'zinc',iron)
 }
 box(null,'oak',.781,1.314,-63.858,1.58,.591,.068,0x51372a)
 draw(null,'plane',id29('交接','海　河'),.781,1.311,-63.812,1.481,.488,1,0xf2e4c3)
}
function quay(w){
 const {box,draw,rod,rand}=w
 const stone=cutStone29()
 for(const s of [-1,1])for(let j=0;j<13;j++){
    const X=s*(4.92+j*1.876),z=-33.761
    box(null,stone,X,.547,z+.363,1.84,.852,.202,0x918573)
    for(const a of [-1,1])draw(null,'tube','zinc',X+a*.587,.571,z+.486,.024,.039,.024,bronze,H)
    if(j%2)continue
    draw(null,'tube','zinc',X,1.431,z,.072,.836,.077,rail)
    draw(null,'round','zinc',X,1.863,z,.094,.071,.091,bronze)
    draw(null,'tube','zinc',X,1.133,z,.106,.171,.103,iron)
    if(!j)continue
    let a=[X,1.775,z]
    for(let n=1;n<=18;n++){
      const f=n/18,b=[X-s*3.752*f,1.775-.469*4*f*(1-f),z-.039*sin(f*PI)]
      rod(null,a,b,.014,'wire',0x756857)
      if(n%3===1)draw(null,'rim','wire',...b,.037,.026,.036,0x8b7154,.137*rand())
      a=b
    }
 }
}
export function pingBridge33(w){
 crossing(w)
 truss(w)
 pivot(w)
 capstan(w,5.928,-31.512)
 opposite(w)
 quay(w)
}
